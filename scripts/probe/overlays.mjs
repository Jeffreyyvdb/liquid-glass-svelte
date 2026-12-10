// The overlays group's scenarios (see scripts/probe.mjs): the accordion, the toast and the page sweep.
// Each runs on the page the core scenarios used, in the same three conditions: with WebGL2, without it, and with reduced motion.
// What is asserted is what the page says (attributes, text, focus, what is in the DOM), never a frame time.
import { join } from 'node:path'

// Software WebGL on a busy machine takes seconds over a pill that opens or a toast that comes in: wait for what the page says, long.
const LONG = 120_000
const click = (page, selector) => page.click(selector, { timeout: LONG })
/** Where a screenshot goes: each condition keeps its own. */
const shot = (out, label, name) => join(out, `${name}${label === 'webgl2' ? '' : label === 'reduced motion' ? '-reduced' : '-fallback'}.png`)
const text = (page, selector) => page.evaluate((sel) => document.querySelector(sel)?.textContent.trim(), selector)

/** True once the glass on `selector` is on and has something painted: ready, its canvas first, and a pixel in it. */
const drawn = (selector) => {
  const el = document.querySelector(selector)
  const canvas = el?.querySelector(':scope > canvas')
  if (!el || !el.hasAttribute('data-glass-ready') || el.firstElementChild !== canvas || !canvas?.width || !canvas.height) return false
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
  return false
}

/** True while `selector` keeps its CSS look: no glass on it, a background that is not clear and the page behind it frosted. (The canvas is there, empty.) */
const plain = (selector) => {
  const el = document.querySelector(selector)
  if (!el) return false
  const style = getComputedStyle(el)
  const alpha = Number(/\/ ([\d.]+)\)$/.exec(style.backgroundColor)?.[1] ?? 1)
  return !el.hasAttribute('data-glass-ready') && alpha > 0 && style.backdropFilter.includes('blur')
}

/** A toast has come in: it is there, its type is `type`, and it is not still arriving. */
const arrived = (type) => {
  const el = [...document.querySelectorAll('[data-glass-toast]')].find((toast) => toast.getAttribute('data-type') === type && !toast.hasAttribute('data-ending-style'))
  return !!el && !el.hasAttribute('data-arriving') && !document.querySelector('[data-glass-gather]')
}

const announced = (words) => [...document.querySelectorAll('[aria-live]')].some((region) => region.textContent.includes(words))

/** Both accordions' pills and tiles, by click and by key. `glass`: they are drawn by the engine; otherwise they keep their CSS look. */
async function accordions({ page, check, until, out, label }, glass) {
  const trigger = (item) => `[data-probe=${item}] button[aria-expanded]`
  const item = (name) => `[data-probe=${name}]`
  const wide = (name) => until(page, (sel) => document.querySelector(sel)?.getBoundingClientRect().width > 250, item(name), LONG)

  // One at a time, by a click.
  await click(page, trigger('pill-bend'))
  check(await until(page, () => document.querySelector('[data-probe=accordion-value]').textContent === 'bend', undefined, LONG), `${label}: a click on a pill opens it, and \`bind:value\` says which`)
  const state = await page.evaluate(
    (sel) => {
      const li = document.querySelector(sel)
      return { open: li.hasAttribute('data-open'), expanded: li.querySelector('button[aria-expanded]').getAttribute('aria-expanded'), region: li.querySelector('[role=region]')?.id === li.querySelector('button[aria-expanded]').getAttribute('aria-controls') }
    },
    item('pill-bend')
  )
  check(state.open && state.expanded === 'true' && state.region, `${label}: the pill is open, its trigger controls the card`, JSON.stringify(state))
  if (glass) check(await until(page, drawn, item('pill-bend'), LONG), `${label}: the open pill has glass drawn on it`)
  else check(await page.evaluate(plain, item('pill-bend')), `${label}: the open pill keeps its CSS look, no glass on it`)
  check(await wide('pill-bend'), `${label}: the pill takes the width of its card`)
  check(await until(page, (sel) => parseFloat(getComputedStyle(document.querySelector(`${sel} [role=region]`)).opacity) > 0.98, item('pill-bend'), LONG), `${label}: its card comes in`)
  check(await page.evaluate(() => [...document.querySelectorAll('[data-probe=accordion-previous], [data-probe=accordion-next], [data-probe=accordion-close]')].every((el) => !el.closest('[inert]') && !el.hasAttribute('inert'))), `${label}: the open card has its previous, next and close buttons`)
  await page.screenshot({ path: shot(out, label, 'accordion') })

  // By the keyboard: Enter on another pill hands the open card over, Escape gives it back and the focus goes to its pill, Space opens one again.
  await page.focus(trigger('pill-rim'))
  await page.keyboard.press('Enter')
  check(await until(page, () => document.querySelector('[data-probe=accordion-value]').textContent === 'rim', undefined, LONG), `${label}: Enter on another pill opens it and closes the first`)
  await page.keyboard.press('Escape')
  check(await until(page, () => document.querySelector('[data-probe=accordion-value]').textContent === 'none', undefined, LONG), `${label}: Escape closes the open card`)
  check(await until(page, (sel) => document.activeElement === document.querySelector(sel), trigger('pill-rim'), LONG), `${label}: the focus goes back to the pill that was open`)
  await page.keyboard.press('Space')
  check(await until(page, () => document.querySelector('[data-probe=accordion-value]').textContent === 'rim', undefined, LONG), `${label}: Space opens the pill again`)

  // The buttons step between cards and close the last one.
  await click(page, '[data-probe=accordion-previous]')
  check(await until(page, () => document.querySelector('[data-probe=accordion-value]').textContent === 'tint', undefined, LONG), `${label}: the previous button opens the card before`)
  await click(page, '[data-probe=accordion-next]')
  check(await until(page, () => document.querySelector('[data-probe=accordion-value]').textContent === 'rim', undefined, LONG), `${label}: the next button opens the card after`)
  await click(page, '[data-probe=accordion-close]')
  check(await until(page, (sel) => document.querySelector('[data-probe=accordion-value]').textContent === 'none' && !document.querySelector(sel).hasAttribute('data-open'), item('pill-rim'), LONG), `${label}: the close button closes it`)

  // Several at once.
  await click(page, trigger('pill-multiple-frost'))
  await click(page, trigger('pill-multiple-bend'))
  check(await until(page, () => document.querySelectorAll('[data-probe^=pill-multiple-][data-open]').length === 2, undefined, LONG), `${label}: with \`multiple\`, two pills stay open together`)
  if (glass) check(await until(page, (sel) => [...document.querySelectorAll(sel)].every((li) => li.hasAttribute('data-glass-ready')), '[data-probe^=pill-multiple-]', LONG), `${label}: every one of them has its glass`)
  // An open pill is its card: Escape, from inside it, closes what is open.
  await page.keyboard.press('Escape')
  check(await until(page, () => document.querySelectorAll('[data-probe=accordion-pills-multiple] [data-open]').length === 0, undefined, LONG), `${label}: Escape closes them all`)

  // Tiles: one is open to begin with.
  check((await text(page, '[data-probe=tiles-value]')) === 'webgl', `${label}: the tiles begin with the one \`bind:value\` names`)
  await click(page, trigger('tile-motion'))
  check(await until(page, () => document.querySelector('[data-probe=tiles-value]').textContent === 'webgl, motion', undefined, LONG), `${label}: a click on a tile opens it beside the first`)
  await page.focus(trigger('tile-webgl'))
  await page.keyboard.press('Enter')
  check(await until(page, () => document.querySelector('[data-probe=tiles-value]').textContent === 'motion', undefined, LONG), `${label}: Enter on an open tile closes it`)
  if (glass) check(await until(page, drawn, item('tile-motion'), LONG), `${label}: the open tile has glass drawn on it`)
  else check(await page.evaluate(plain, item('tile-motion')), `${label}: the tiles keep their CSS look`)
}

/** A toast comes in as glass (or its CSS look), is announced, is closed from its corner, and another leaves by itself. */
async function toasts({ page, check, until, out, label }, glass) {
  const toast = (type) => `[data-glass-toast][data-type=${type}]`
  const gone = (type) => until(page, (t) => !document.querySelector(`[data-glass-toast][data-type=${t}]`), type, LONG)

  await click(page, '[data-probe=toast-loading]')
  check(await until(page, arrived, 'loading', LONG), `${label}: toast() raises a toast`)
  if (glass) check(await until(page, drawn, toast('loading'), LONG), `${label}: the toast is glass`)
  else check(await page.evaluate(plain, toast('loading')), `${label}: the toast keeps its CSS look, no glass on it`)
  check(await until(page, announced, 'Uploading photos', LONG), `${label}: the toast is announced in a live region`)
  check(await page.evaluate(() => document.querySelector('[data-slot=toast-region]')?.matches(':popover-open') ?? false), `${label}: the toast stands in the top layer`)
  await page.screenshot({ path: shot(out, label, 'toast') })

  // The close button in its corner shows while the pointer is on the toast.
  await page.hover(toast('loading'), { timeout: LONG })
  await click(page, `${toast('loading')} [aria-label=Close]`)
  check(await gone('loading'), `${label}: the toast closes from its corner and leaves`)
  check(await until(page, () => !document.querySelector('[data-glass-gather]'), undefined, LONG), `${label}: nothing of the toast is left on the page`)

  // One that is left alone goes by itself.
  await click(page, '[data-probe=toast-success]')
  check(await until(page, arrived, 'success', LONG), `${label}: a second toast comes in`)
  check(await until(page, announced, 'Changes saved', LONG), `${label}: it is announced too`)
  check(await gone('success'), `${label}: and a toast nobody touches leaves by itself`)

  if (glass) {
    // Two that stay are a pile; a press opens it into a list under a header, and the header's button clears it.
    await click(page, '[data-probe=toast-loading]')
    check(await until(page, arrived, 'loading', LONG), `${label}: a toast that does not leave stays`)
    await until(page, () => !document.querySelector('[data-glass-gather]'), undefined, LONG)
    await click(page, '[data-probe=toast-loading]')
    check(await until(page, () => document.querySelectorAll('[data-glass-toast]:not([data-ending-style])').length === 2 && Number(document.querySelector('[data-slot=toast-region]').style.getPropertyValue('--toast-count')) === 2, undefined, LONG), `${label}: two toasts make a pile`)
    await until(page, () => !document.querySelector('[data-glass-gather]'), undefined, LONG)
    const box = await page.locator('[data-glass-toast][data-front]').boundingBox({ timeout: LONG })
    await page.mouse.click(box.x + 40, box.y + box.height / 2)
    check(await until(page, () => document.querySelector('[data-slot=toast-region]').hasAttribute('data-listed') || document.querySelector('[data-slot=toast-region]').style.getPropertyValue('--glass-toast-open') === '1', undefined, LONG), `${label}: a press on the pile opens it into a list`)
    check(await until(page, () => [...document.querySelectorAll('[data-slot=toast-region] button')].filter((b) => /^(Show less|Clear)$/.test(b.textContent.trim())).length === 2, undefined, LONG), `${label}: the list has a header with its two buttons`)
    await click(page, '[data-slot=toast-region] button:has-text("Clear")')
    check(await until(page, () => !document.querySelector('[data-glass-toast]'), undefined, LONG), `${label}: the header's clear button sends every toast away`)
  }
}

/** The page sweep: it plays where WebGL2, view transitions and motion are, and the page turns either way. */
async function sweeps({ page, check, until, out, label }, plays) {
  await page.evaluate(() => {
    const log = (window.__sweep = { seen: false, transitions: 0, scroll: scrollY })
    new MutationObserver(() => document.documentElement.hasAttribute('data-sweep') && (log.seen = true)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sweep'] })
    const start = document.startViewTransition?.bind(document)
    if (start)
      document.startViewTransition = (...args) => {
        log.transitions++
        return start(...args)
      }
  })
  await page.locator('[data-probe=sweep]').scrollIntoViewIfNeeded({ timeout: LONG })
  const before = await page.evaluate(() => ({ text: document.querySelector('[data-probe=sweep-page]').textContent, label: document.querySelector('[data-probe=sweep]').textContent.trim(), scroll: scrollY }))
  await click(page, '[data-probe=sweep]')
  if (plays) {
    check(await until(page, () => window.__sweep.seen, undefined, LONG), `${label}: the sweep runs (html[data-sweep] is set)`)
    check(await page.evaluate(() => !!document.querySelector('[data-sweep-band]') || window.__sweep.transitions > 0), `${label}: it draws its band and holds a view transition`)
    await page.screenshot({ path: shot(out, label, 'sweep') })
  }
  check(await until(page, () => document.querySelector('[data-probe=sweep-page]').textContent === 'Page two', undefined, LONG), `${label}: the page turns to its other side`)
  const settled = await until(page, () => !document.documentElement.hasAttribute('data-sweep') && !document.querySelector('[data-sweep-band], [data-glass-gather]'), undefined, LONG)
  const after = await page.evaluate(() => ({
    sweep: document.documentElement.hasAttribute('data-sweep'),
    leftovers: document.querySelectorAll('[data-sweep-band], [data-sweep-unnamed], [data-sweep-kept], [data-glass-gather]').length,
    inert: document.querySelector('[data-probe=sweep]').closest('[inert]') !== null,
    scroll: scrollY,
    label: document.querySelector('[data-probe=sweep]').textContent.trim(),
    transitions: window.__sweep.transitions,
    seen: window.__sweep.seen,
  }))
  check(settled && !after.sweep && after.leftovers === 0, `${label}: the sweep leaves no band, mark or layer on the page`, JSON.stringify(after))
  check(!after.inert && Math.abs(after.scroll - before.scroll) < 2, `${label}: the button works again and the page has not moved`, `${before.scroll} -> ${after.scroll}`)
  check(after.label !== before.label, `${label}: the page's own state changed with it, the button now offers to play it back`)
  if (plays) check(after.transitions === 1, `${label}: one view transition for the whole sweep`, String(after.transitions))
  else {
    check(!after.seen && after.transitions === 0, `${label}: the sweep does not play, and the page turns without it`, JSON.stringify({ seen: after.seen, transitions: after.transitions }))
    await page.screenshot({ path: shot(out, label, 'sweep') })
  }
}

export async function withGlass(context) {
  await accordions(context, true)
  await toasts(context, true)
  await sweeps(context, true)
}

export async function withoutGlass(context) {
  await accordions(context, false)
  await toasts(context, false)
  await sweeps(context, false)
}

export async function reducedMotion(context) {
  // Glass is drawn, the motion is not: a pill takes its size at once, a toast comes in without its page leaning, the sweep does not play.
  await accordions(context, true)
  await toasts(context, true)
  await sweeps(context, false)
}
