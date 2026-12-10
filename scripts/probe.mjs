#!/usr/bin/env node
// Builds the demo, serves it, and drives headless Chromium over it: does the glass really draw,
// does a popup open and close, and does the CSS look stay when WebGL2 is not there.
// One PASS/FAIL line per assertion; exits 1 on any FAIL. Screenshots go to probe-out/.
//
//   bun run probe                 build, then probe
//   PROBE_SKIP_BUILD=1 …          probe the build that is already in .svelte-kit/
//   PROBE_CHROMIUM=/path/to/chrome …
//   PROBE_GL=gpu …                draw with the machine's GPU instead of in software

import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'probe-out')
const port = Number(process.env.PROBE_PORT ?? 4319)
const url = `http://127.0.0.1:${port}/`
mkdirSync(out, { recursive: true })

const viewport = { width: 1280, height: 1500 }

let failed = 0
const check = (ok, name, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`)
}
// A ceiling, not a delay: on a loaded machine software WebGL draws a frame or two a second.
const until = async (page, fn, arg, timeout = 60_000) =>
  page
    .waitForFunction(fn, arg, { timeout })
    .then(() => true)
    .catch(() => false)

function browserPath() {
  const candidates = [
    process.env.PROBE_CHROMIUM,
    chromium.executablePath(),
    join(homedir(), '.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell'),
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ]
  const found = candidates.find((path) => path && existsSync(path))
  if (!found) throw new Error('No Chromium found. Set PROBE_CHROMIUM, or run `bunx playwright-core install chromium-headless-shell`.')
  return found
}

async function serve() {
  if (!process.env.PROBE_SKIP_BUILD) {
    const build = spawnSync('bun', ['run', 'build'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] })
    if (build.status !== 0) throw new Error('The demo did not build.')
  }
  const server = spawn('bun', ['x', 'vite', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore', detached: true })
  const stop = () => {
    try {
      process.kill(-server.pid)
    } catch {}
  }
  for (let i = 0; i < 100; i++) {
    if (await fetch(url).then((r) => r.ok, () => false)) return stop
    await new Promise((done) => setTimeout(done, 200))
  }
  stop()
  throw new Error(`The demo did not come up on ${url}.`)
}

/**
 * What the page says about its glass, read in the page. A GlassSlideToConfirm is left out of these
 * core checks (its root has a `[data-glass-slide=thumb]`): it draws only its thumb's lens, while it
 * is held or moving, and marks that with `data-glass-moving`, never `data-glass-ready`. The buttons
 * group's own scenarios (scripts/probe/buttons.mjs) judge it.
 */
const hosts = () =>
  [...document.querySelectorAll('[data-glass-host]:not(:has([data-glass-slide="thumb"]))')].map((el) => ({
    name: el.getAttribute('data-probe') ?? el.textContent.trim().slice(0, 24),
    ready: el.hasAttribute('data-glass-ready'),
    canvasFirst: el.firstElementChild?.tagName === 'CANVAS',
    painted: (() => {
      const canvas = el.querySelector(':scope > canvas')
      if (!canvas || !canvas.width || !canvas.height) return false
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
      return false
    })(),
  }))

/** Glass off screen is not drawn, so bring each host into view and wait for it, top to bottom. */
async function everyHostReady(page) {
  const count = await page.evaluate(() => document.querySelectorAll('[data-glass-host]:not(:has([data-glass-slide="thumb"]))').length)
  for (let i = 0; i < count; i++) {
    await page.evaluate((n) => document.querySelectorAll('[data-glass-host]:not(:has([data-glass-slide="thumb"]))')[n]?.scrollIntoView({ block: 'center' }), i)
    await until(page, (n) => document.querySelectorAll('[data-glass-host]:not(:has([data-glass-slide="thumb"]))')[n]?.hasAttribute('data-glass-ready') ?? true, i, 5_000)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
}

// Each component group's own scenarios: scripts/probe/<group>.mjs, exporting any of withGlass,
// withoutGlass and reducedMotion. Each gets the same page as the core scenarios, after them, moved
// to `?only=<group>`: the demo with that group's section alone, so no check waits on another
// group's glass (software WebGL draws every visible surface each frame).
const probeDir = join(root, 'scripts/probe')
const groups = existsSync(probeDir)
  ? await Promise.all(readdirSync(probeDir).filter((f) => f.endsWith('.mjs')).sort().map(async (f) => ({ name: f.replace(/\.mjs$/, ''), mod: await import(pathToFileURL(join(probeDir, f)).href) })))
  : []
const runGroups = async (phase, page, label) => {
  for (const { name, mod } of groups) {
    if (!mod[phase]) continue
    await goto(page, `${url}?only=${name}`)
    await mod[phase]({ page, check, until, out, label })
  }
}

/** Load a demo page and wait for it to hydrate (the layout marks <html>), not just for the network. */
async function goto(page, address) {
  await page.goto(address, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-hydrated'), null, { timeout: 60_000 })
}

async function open(page, errors, label) {
  await goto(page, `${url}?only=core`)
  check(errors.length === 0, `${label}: the demo loads without an error`, errors.join(' | ').slice(0, 300))
}

async function withGlass(browser) {
  const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' })
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  await open(page, errors, 'webgl2')
  check(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')), 'webgl2: this browser has WebGL2')

  await everyHostReady(page)
  const all = await page.evaluate(hosts)
  const unready = all.filter((host) => !host.ready)
  check(all.length >= 16 && unready.length === 0, 'webgl2: every [data-glass-host] gets data-glass-ready', `${all.length - unready.length}/${all.length}${unready.length ? `, not ready: ${unready.map((h) => h.name).join(', ')}` : ''}`)
  check(all.every((host) => host.canvasFirst), 'webgl2: the canvas is each host\'s first child', all.filter((h) => !h.canvasFirst).map((h) => h.name).join(', '))
  const blank = all.filter((host) => !host.painted)
  check(blank.length === 0, 'webgl2: every host\'s canvas has glass painted on it', blank.map((h) => h.name).join(', '))
  check(await page.evaluate(() => document.head.querySelectorAll('style[data-glass-css="liquid-glass"]').length === 1), 'webgl2: GLASS_CSS is in the head once')
  await page.screenshot({ path: join(out, 'demo-glass.png') })

  const link = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=link]')
    return { tag: el?.tagName, ready: el?.hasAttribute('data-glass-ready'), text: el?.textContent.trim() }
  })
  check(link.tag === 'A' && link.ready && link.text === 'A link', 'webgl2: GlassButton with `render` puts the glass on a link', JSON.stringify(link))

  await page.click('[data-probe=save]')
  const swapped = await until(page, () => {
    const el = document.querySelector('[data-probe=save]')
    return el.querySelectorAll('[data-glass-letter]').length === 5 && el.querySelector('.sr-only')?.textContent === 'Saved' && !!el.querySelector('[data-glass-in] svg')
  })
  check(swapped, 'webgl2: a label that changes comes in letter by letter, an icon as one piece')

  // The glass's own pixels, in the middle of its body: what is drawn under the anchor, not the page beside it.
  await page.evaluate(() => {
    window.__lightOf = (canvas) => {
      const host = canvas.parentElement.getBoundingClientRect()
      const box = canvas.getBoundingClientRect()
      const sx = canvas.width / box.width
      const sy = canvas.height / box.height
      const x = Math.round((host.left + host.width * 0.3 - box.left) * sx)
      const y = Math.round((host.top + host.height * 0.3 - box.top) * sy)
      const data = canvas.getContext('2d').getImageData(x, y, Math.max(1, Math.round(host.width * 0.4 * sx)), Math.max(1, Math.round(host.height * 0.4 * sy))).data
      let sum = 0
      for (let i = 0; i < data.length; i += 4) sum += data[i] + data[i + 1] + data[i + 2]
      return sum / (data.length / 4) / 3
    }
  })
  const body = () => page.evaluate(() => window.__lightOf(document.querySelector('[data-probe=own] > canvas')))
  await page.evaluate(() => (window.__own = document.querySelector('[data-probe=own] > canvas')))
  const lightBefore = await body()
  await page.locator('[data-probe=attachment] input[type=range]').fill('0.2')
  const retinted = await until(page, ([before]) => {
    const canvas = document.querySelector('[data-probe=own] > canvas')
    return !!canvas && Math.abs(window.__lightOf(canvas) - before) > 3
  }, [lightBefore], 15_000)
  const lightAfter = await body()
  check(retinted && (await page.evaluate(() => window.__own === document.querySelector('[data-probe=own] > canvas') && document.querySelector('[data-probe=own]').hasAttribute('data-glass-ready'))), 'webgl2: glass() draws a new tint on the same canvas, without building the glass again', `body light ${lightBefore.toFixed(1)} -> ${lightAfter.toFixed(1)}`)
  const washed = await until(page, () => document.querySelector('[data-probe=washed]')?.getAttribute('data-glass-tone') === 'light')
  check(washed, 'webgl2: glass over a faint black wash on a light page stays light glass', await page.getAttribute('[data-probe=washed]', 'data-glass-tone'))
  await page.uncheck('[data-probe=toggle]')
  const gone = await until(page, () => {
    const el = document.querySelector('[data-probe=own]')
    return !el.querySelector('canvas') && !el.hasAttribute('data-glass-host') && !el.hasAttribute('data-glass-ready')
  })
  check(gone && (await page.evaluate(() => !window.__own.isConnected)), 'webgl2: glass() leaves nothing behind when its element goes')
  await page.check('[data-probe=toggle]')
  check(await until(page, () => document.querySelector('[data-probe=own]').hasAttribute('data-glass-ready')), 'webgl2: glass() draws again when it is attached again')

  for (const over of ['neck', 'center', 'edge']) {
    const trigger = `[data-probe=trigger-${over}]`
    const content = `[data-probe=content-${over}]`
    await page.click(trigger)
    const opened = await until(page, (sel) => {
      const el = document.querySelector(sel)
      if (!el || !el.hasAttribute('data-open') || el.hasAttribute('data-glass-off')) return false
      const canvas = el.querySelector(':scope > canvas')
      if (!canvas || !canvas.width) return false
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
      return false
    }, content)
    check(opened, `webgl2: the ${over} menu opens with glass drawn on its popup`)
    // The list has come in once it and its items are opaque (a morphing surface brings the list in as one).
    const listed = await until(page, (sel) => {
      const items = [...document.querySelectorAll(`${sel} [role=menuitem]`)]
      const shown = (el) => parseFloat(getComputedStyle(el).opacity) > 0.98
      return items.length === 4 && shown(document.querySelector(`${sel} [data-glass-list]`)) && shown(items[0]) && shown(items[3])
    }, content)
    const places = await page.evaluate((sel) => [...document.querySelector(`${sel} [data-glass-list]`).children].map((el) => el.style.getPropertyValue('--glass-i')).join(','), content)
    check(listed && places === '0,1,2,3,4', `webgl2: the ${over} menu's items arrive, each with its place in the queue`, places)
    if (over === 'neck') await page.screenshot({ path: join(out, 'menu-open.png') })
    else await page.screenshot({ path: join(out, `menu-open-${over}.png`) })

    // The order of a close, written down in the page: frame times say nothing on a machine that draws WebGL in software.
    await page.evaluate((sel) => {
      const el = document.querySelector(sel)
      const hold = el.querySelector('[data-glass-hold]')
      const log = (window.__close = [])
      const once = (word) => log.includes(word) || log.push(word)
      new MutationObserver(() => {
        if (!el.hasAttribute('data-ending-style') || log.length) return
        once('ending')
        once(hold.getAnimations().some((a) => a.playState === 'running') ? 'held' : 'not held')
      }).observe(el, { attributes: true, attributeFilter: ['data-ending-style'] })
      const finish = Animation.prototype.finish
      Animation.prototype.finish = function () {
        if (this.effect?.target === hold) once(el.isConnected ? 'released' : 'released too late')
        return finish.call(this)
      }
      new MutationObserver(() => {
        if (el.isConnected) return
        once('left')
        Animation.prototype.finish = finish
      }).observe(el.parentNode, { childList: true })
    }, content)
    await page.keyboard.press('Escape')
    await until(page, (sel) => !document.querySelector(sel), content)
    const order = (await page.evaluate(() => window.__close)).join(', ')
    check(order === 'ending, held, released, left', `webgl2: the ${over} menu stays mounted until its glass is back in the control, then leaves`, order)
    check(await until(page, (sel) => document.querySelector(sel).hasAttribute('data-glass-ready') && !document.querySelector(sel).hasAttribute('data-glass-morphing'), trigger), `webgl2: the ${over} menu's control is glass again after it closes`)
  }

  await page.click('[data-probe=trigger-neck]')
  await page.click('[data-probe=content-neck] [role=menuitem]:nth-child(2)')
  check(await until(page, () => document.querySelector('[data-probe=chosen]').textContent === 'Duplicate' && !document.querySelector('[data-probe=content-neck]')), 'webgl2: choosing an item runs onSelect and closes the menu')

  await page.click('[data-probe=lens] [role=radio]:has-text("Month")')
  check(await until(page, () => document.querySelector('[data-probe=lens] [aria-checked=true]')?.textContent.trim() === 'Month' && document.querySelector('[data-probe=lens] [role=radiogroup]').firstElementChild.tagName === 'CANVAS'), 'webgl2: glassLens() keeps the options working, its canvas first in the container')

  await runGroups('withGlass', page, 'webgl2')
  check(errors.length === 0, 'webgl2: no error was logged along the way', errors.join(' | ').slice(0, 300))
  await page.close()
}

async function withoutGlass(browser) {
  const context = await browser.newContext({ viewport, reducedMotion: 'no-preference' })
  await context.addInitScript(() => {
    for (const Canvas of [HTMLCanvasElement, globalThis.OffscreenCanvas].filter(Boolean)) {
      const getContext = Canvas.prototype.getContext
      Canvas.prototype.getContext = function (type, ...rest) {
        return type === 'webgl2' ? null : getContext.call(this, type, ...rest)
      }
    }
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await open(page, errors, 'no webgl2')
  await page.waitForTimeout(1500)
  const state = await page.evaluate(() => {
    const button = document.querySelector('[data-probe=buttons] button')
    const style = getComputedStyle(button)
    return {
      hosts: document.querySelectorAll('[data-glass-host]').length,
      ready: document.querySelectorAll('[data-glass-ready]').length,
      background: style.backgroundColor,
      border: style.borderTopWidth,
    }
  })
  check(state.hosts >= 16 && state.ready === 0, 'no webgl2: nothing is glass-ready', `${state.ready}/${state.hosts}`)
  check(!/, 0\)$|transparent/.test(state.background) && state.border === '1px', 'no webgl2: a button keeps its CSS look', `background ${state.background}, border ${state.border}`)
  await page.screenshot({ path: join(out, 'demo-fallback.png') })

  await page.click('[data-probe=trigger-neck]')
  const opened = await until(page, () => {
    const el = document.querySelector('[data-probe=content-neck]')
    if (!el || !el.hasAttribute('data-open') || !el.hasAttribute('data-glass-off')) return false
    const item = el.querySelector('[role=menuitem]')
    return getComputedStyle(item).opacity === '1' && !/, 0\)$|transparent/.test(getComputedStyle(el).backgroundColor)
  })
  check(opened, 'no webgl2: the menu opens as a plain frosted list')
  await page.screenshot({ path: join(out, 'menu-open-fallback.png') })
  await page.keyboard.press('Escape')
  check(await until(page, () => !document.querySelector('[data-probe=content-neck]')), 'no webgl2: the menu closes')
  await runGroups('withoutGlass', page, 'no webgl2')
  check(errors.length === 0, 'no webgl2: no error was thrown along the way', errors.join(' | ').slice(0, 300))
  await context.close()
}

async function reducedMotion(browser) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await open(page, errors, 'reduced motion')
  await everyHostReady(page)
  check(await page.evaluate(() => [...document.querySelectorAll('[data-glass-host]:not(:has([data-glass-slide="thumb"]))')].every((el) => el.hasAttribute('data-glass-ready'))), 'reduced motion: every [data-glass-host] gets data-glass-ready')
  await page.click('[data-probe=trigger-neck]')
  check(await until(page, () => document.querySelector('[data-probe=content-neck]')?.hasAttribute('data-open') && getComputedStyle(document.querySelector('[data-probe=content-neck] [role=menuitem]')).opacity === '1'), 'reduced motion: the menu opens')
  await page.keyboard.press('Escape')
  check(await until(page, () => !document.querySelector('[data-probe=content-neck]')), 'reduced motion: the menu closes')
  await runGroups('reducedMotion', page, 'reduced motion')
  check(errors.length === 0, 'reduced motion: no error was thrown along the way', errors.join(' | ').slice(0, 300))
  await page.close()
}

// A GPU-less machine draws WebGL2 in software, a few frames a second: slow, and the same everywhere. PROBE_GL=gpu uses the machine's own.
const gl = process.env.PROBE_GL === 'gpu' ? ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=gl-egl'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

const stop = await serve()
let browser
try {
  browser = await chromium.launch({
    executablePath: browserPath(),
    args: gl,
  })
  await withGlass(browser)
  await withoutGlass(browser)
  await reducedMotion(browser)
} catch (error) {
  check(false, 'the probe ran to its end', String(error).slice(0, 400))
} finally {
  await browser?.close()
  stop()
}
console.log(failed ? `${failed} FAILED` : 'ALL PASSED')
process.exit(failed ? 1 : 0)
