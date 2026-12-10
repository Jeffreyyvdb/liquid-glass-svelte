// The buttons group: GlassBadge, GlassActionButton, GlassButtonGroup, GlassSlideToConfirm.
// Each export gets the page the core scenarios used, after them (see scripts/probe.mjs).
// A GPU-less machine draws WebGL2 in software, a few frames a second, so the waits are long.
import { join } from 'node:path'

const q = (name) => `[data-probe=${name}]`
const slider = (name) => `${q(name)} [role=slider]`
const SLOW = 60_000

const show = (page, selector, block = 'center') => page.evaluate(([s, b]) => document.querySelector(s)?.scrollIntoView({ block: b }), [selector, block])
const text = (page, selector) => page.evaluate((s) => document.querySelector(s)?.textContent.trim(), selector)
const attr = (page, selector, name) => page.evaluate(([s, n]) => document.querySelector(s)?.getAttribute(n), [selector, name])
const phase = (page, selector) => page.evaluate((s) => document.querySelector(s)?.dataset.state, selector)
const width = (page, selector) => page.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().width, selector)
const active = (page) => page.evaluate(() => document.activeElement?.getAttribute('data-probe') ?? document.activeElement?.tagName)

/** A screenshot of one section, clipped to what is on screen. */
async function shoot(page, selector, file) {
  await show(page, selector, 'start')
  const clip = await page.evaluate((s) => {
    const box = document.querySelector(s).getBoundingClientRect()
    const x = Math.max(0, box.x)
    const y = Math.max(0, box.y)
    return { x, y, width: Math.max(1, Math.min(box.width, innerWidth - x)), height: Math.max(1, Math.min(box.height, innerHeight - y)) }
  }, selector)
  await page.screenshot({ path: file, clip })
}

/** What a host says about its glass: ready, canvas first, and pixels on it. */
const look = (page, selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s)
    const canvas = el?.querySelector(':scope > canvas')
    let painted = false
    if (canvas?.width && canvas.height) {
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) painted = true
    }
    return { found: !!el, ready: el?.hasAttribute('data-glass-ready') ?? false, canvasFirst: el?.firstElementChild?.tagName === 'CANVAS', painted }
  }, selector)

/** A number that changes when the canvas is drawn differently. */
const signature = (page, selector) =>
  page.evaluate((s) => {
    const canvas = document.querySelector(s)?.querySelector(':scope > canvas')
    if (!canvas?.width || !canvas.height) return -1
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    let sum = 0
    for (let i = 0; i < pixels.length; i += 5) sum = (sum * 31 + pixels[i]) % 1_000_003
    return sum
  }, selector)

/**
 * Records every `data-state` an element goes through, with its `aria-busy` and `aria-disabled` then.
 * Polling would miss a state that lasts a second when the page draws at a few frames a second.
 */
const watch = (page, selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s)
    const log = ((window.__states ??= {})[s] = [])
    const note = () => {
      const state = el.dataset.state
      if (log.at(-1)?.state !== state) log.push({ state, busy: el.getAttribute('aria-busy'), disabled: el.getAttribute('aria-disabled') })
    }
    note()
    new MutationObserver(note).observe(el, { attributes: true })
  }, selector)
const states = (page, selector) => page.evaluate((s) => window.__states[s].map((x) => x.state).join('>'), selector)
const went = (until, page, selector, way, timeout = SLOW) => until(page, ([s, w]) => window.__states[s].map((x) => x.state).join('>').includes(w), [selector, way], timeout)
const during = (page, selector, state) => page.evaluate(([s, w]) => window.__states[s].find((x) => x.state === w), [selector, state])

/** A real pointer press on a control, in the middle of it. */
async function press(page, selector) {
  await show(page, selector)
  await page.click(selector, { timeout: SLOW })
}

/** Move the thumb with the pointer: `to` is the share of its way (past 1 is the end). */
async function drag(page, selector, { to = 1, release = true } = {}) {
  await show(page, selector)
  const box = await page.evaluate((s) => {
    const root = document.querySelector(s)
    const thumb = root.querySelector('[data-glass-slide=thumb]').getBoundingClientRect()
    return { x: thumb.x + thumb.width / 2, y: thumb.y + thumb.height / 2, travel: root.getBoundingClientRect().width - thumb.width }
  }, selector)
  await page.mouse.move(box.x, box.y)
  await page.mouse.down()
  for (let i = 1; i <= 8; i++) await page.mouse.move(box.x + ((box.travel * to + (to >= 1 ? 6 : 0)) * i) / 8, box.y)
  if (release) await page.mouse.up()
}

// ---------------------------------------------------------------------------------------------
// GlassBadge

async function badges({ page, check, until, out, label }, mode) {
  const ok = (cond, name, detail) => check(cond, `${label}: GlassBadge ${name}`, detail)
  const host = `${q('badge-card')} [data-glass-host]`
  await show(page, host)
  ok((await text(page, `${host} .sr-only`)) === 'New', 'keeps its word for screen readers', await text(page, `${host} .sr-only`))

  if (mode === 'plain') {
    ok(!(await look(page, host)).ready, 'is not ready without WebGL2')
    const flow = await page.evaluate(async (s) => {
      const marquee = document.querySelector(`${s} [data-glass-marquee]`)
      const visible = getComputedStyle(marquee.parentElement).visibility
      const first = getComputedStyle(marquee).transform
      await new Promise((done) => setTimeout(done, 700))
      return { visible, animation: getComputedStyle(marquee).animationName, moved: getComputedStyle(marquee).transform !== first }
    }, host)
    ok(flow.visible === 'visible' && flow.animation !== 'none' && flow.moved, 'flows as a CSS marquee', JSON.stringify(flow))
    await shoot(page, q('family-badge'), join(out, 'buttons-badge-fallback.png'))
    return
  }

  const state = await until(page, (s) => document.querySelector(s)?.hasAttribute('data-glass-ready'), host, SLOW)
  const drawn = await look(page, host)
  ok(state && drawn.ready && drawn.canvasFirst && drawn.painted, 'is drawn as glass: ready, canvas first, painted', JSON.stringify(drawn))
  const hidden = await page.evaluate((s) => [...document.querySelectorAll(`${s} [data-glass-fallback]`)].every((el) => getComputedStyle(el).visibility === 'hidden'), host)
  ok(hidden, 'hides its CSS fallback once the glass is drawn')
  const clear = await look(page, `${q('badge-clear')} [data-glass-host]`)
  ok(clear.ready && clear.painted, 'with a low tint is drawn too', JSON.stringify(clear))

  const first = await signature(page, host)
  if (mode === 'still') {
    await page.waitForTimeout(1500)
    ok(first > 0 && (await signature(page, host)) === first, 'holds still with reduced motion')
  } else {
    const flows = await until(page, ([s, was]) => {
      const canvas = document.querySelector(s)?.querySelector(':scope > canvas')
      if (!canvas?.width) return false
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      let sum = 0
      for (let i = 0; i < pixels.length; i += 5) sum = (sum * 31 + pixels[i]) % 1_000_003
      return sum !== was
    }, [host, first], SLOW)
    const where = await page.evaluate((s) => {
      const box = document.querySelector(s).getBoundingClientRect()
      return { top: Math.round(box.top), bottom: Math.round(box.bottom), viewport: innerHeight, hidden: document.hidden }
    }, host)
    ok(flows, 'flows: its glass is drawn differently a moment later', flows ? '' : `${first} -> ${await signature(page, host)}, ${JSON.stringify(where)}`)
    await shoot(page, q('family-badge'), join(out, 'buttons-badge.png'))
  }
}

// ---------------------------------------------------------------------------------------------
// GlassActionButton

async function actions({ page, check, until, out, label }, mode) {
  const ok = (cond, name, detail) => check(cond, `${label}: GlassActionButton ${name}`, detail)
  const button = q('action')
  const runs = () => text(page, q('action-runs'))
  await show(page, button)

  if (mode === 'glass') {
    await until(page, (s) => document.querySelector(s)?.hasAttribute('data-glass-ready'), button, SLOW)
    const drawn = await look(page, button)
    ok(drawn.ready && drawn.canvasFirst && drawn.painted, 'is drawn as glass: ready, canvas first, painted', JSON.stringify(drawn))
    await shoot(page, q('family-action'), join(out, 'buttons-action.png'))
  } else if (mode === 'plain') {
    const css = await page.evaluate((s) => {
      const el = document.querySelector(s)
      return { ready: el.hasAttribute('data-glass-ready'), background: getComputedStyle(el).backgroundColor, divider: !!el.querySelector('[data-glass-fallback]') && getComputedStyle(el.querySelector('[data-glass-fallback]')).visibility }
    }, button)
    ok(!css.ready && !/, 0\)$|transparent/.test(css.background) && css.divider === 'visible', 'keeps its CSS look and its divider without WebGL2', JSON.stringify(css))
    await shoot(page, q('family-action'), join(out, 'buttons-action-fallback.png'))
  }
  ok((await phase(page, button)) === 'idle' && (await attr(page, button, 'aria-busy')) === 'false', 'starts idle')
  ok((await text(page, `${button} .sr-only`)) === 'Deploy to production', 'keeps its label for screen readers', await text(page, `${button} .sr-only`))

  // Press it: pending, then success.
  await watch(page, button)
  await press(page, button)
  ok(await went(until, page, button, 'idle>pending>success'), 'a press makes it pending, then it succeeds', await states(page, button))
  const busy = await during(page, button, 'pending')
  ok(busy?.busy === 'true' && busy?.disabled === 'true', 'is busy and disabled while it runs', JSON.stringify(busy))
  ok((await text(page, `${button} [role=status]`)) === 'Deployed', 'announces its success', await text(page, `${button} [role=status]`))
  ok((await page.evaluate((s) => !!document.querySelector(`${s} [data-glass-draw]`), button)) && (await attr(page, button, 'aria-disabled')) === 'true', 'draws its check and stays disabled')
  ok((await runs()) === '1', 'ran once', `runs ${await runs()}`)
  if (mode === 'glass') ok((await look(page, button)).ready, 'stays glass through the change')

  // Start over: the key changes and it is idle again. A second press while it runs starts nothing.
  await press(page, q('action-restart'))
  ok(await until(page, (s) => document.querySelector(s).dataset.state === 'idle' && !document.querySelector(s).hasAttribute('aria-disabled'), button, SLOW), 'comes back to idle when its resetKey changes')
  await page.evaluate((s) => {
    const el = document.querySelector(s)
    el.click()
    el.click()
  }, button)
  ok(await until(page, (s) => document.querySelector(s).dataset.state === 'success', button, SLOW), 'a second press in the same moment...')
  ok((await runs()) === '2', '...starts nothing more', `runs ${await runs()}`)
  await press(page, q('action-restart'))
  await until(page, (s) => document.querySelector(s).dataset.state === 'idle', button, SLOW)
  await page.focus(button)
  await page.keyboard.press('Enter')
  ok(await until(page, (s) => document.querySelector(s).dataset.state === 'success', button, SLOW), 'runs from the keyboard too')
  ok((await runs()) === '3', 'once per press', `runs ${await runs()}`)

  // resetAfter: it returns to idle by itself, its icon back.
  const reset = q('action-reset')
  await show(page, reset)
  const icon = (s) => document.querySelector(`${s} [data-glass-drop] path`)?.getAttribute('d')
  ok((await page.evaluate(icon, reset)) === 'M12 5v14M5 12h14', 'shows the icon it is given')
  await watch(page, reset)
  await press(page, reset)
  ok(await went(until, page, reset, 'idle>pending>success>idle'), 'with an icon: it succeeds, then returns to idle by itself after resetAfter', await states(page, reset))

  // A failing action: back to idle, its error label said, the error handed on.
  const fails = q('action-fails')
  await press(page, fails)
  ok(await until(page, () => document.querySelector('[data-probe=action-failure]').textContent === 'Offline', null, SLOW), 'a failing action calls onActionError with its error', await text(page, q('action-failure')))
  ok(await until(page, (s) => document.querySelector(s).dataset.state === 'idle', fails, SLOW), 'and returns to idle to be tried again')
  ok((await text(page, `${fails} [role=status]`)) === 'Not sent, retry', 'announces its error label', await text(page, `${fails} [role=status]`))

  // sweep: the page leans in while it runs, the change lands, nothing is left behind.
  const sweep = q('action-sweep')
  await press(page, sweep)
  ok(await until(page, () => document.querySelector('[data-probe=action-published]').textContent === 'published', null, SLOW), 'with a sweep: its change runs', await text(page, q('action-published')))
  ok(await until(page, (s) => document.querySelector(s).dataset.state === 'success' && !document.querySelector('[data-sweep-band], [data-sweep]') && !document.querySelector(s).inert, sweep, SLOW), 'and the sweep leaves nothing behind (no band, nothing inert)')
}

// ---------------------------------------------------------------------------------------------
// GlassButtonGroup

async function groups({ page, check, until, out, label }, mode) {
  const ok = (cond, name, detail) => check(cond, `${label}: GlassButtonGroup ${name}`, detail)
  const message = q('group-message')
  const body = (item) => `${q(item)}`
  const bodyWidth = (item) => page.evaluate((s) => document.querySelector(s).closest('[data-glass-host]').getBoundingClientRect().width, body(item))
  await show(page, message)

  const shape = await page.evaluate((s) => {
    const el = document.querySelector(s)
    return { role: el.getAttribute('role'), host: el.hasAttribute('data-glass-host'), bodies: el.querySelectorAll('[data-glass-host]').length }
  }, message)
  ok(shape.role === 'toolbar' && !shape.host && shape.bodies === 4, 'a group of groups is a toolbar that draws no glass, its four groups do', JSON.stringify(shape))

  if (mode === 'glass') {
    await until(page, (s) => [...document.querySelectorAll(`${s} [data-glass-host]`)].every((el) => el.hasAttribute('data-glass-ready')), message, SLOW)
    const drawn = await page.evaluate((s) => [...document.querySelectorAll(`${s} [data-glass-host]`)].map((el) => el.hasAttribute('data-glass-ready') && el.firstElementChild?.tagName === 'CANVAS'), message)
    ok(drawn.every(Boolean), 'every body of the message group is drawn as glass', JSON.stringify(drawn))
  } else if (mode === 'plain') {
    const css = await page.evaluate((s) => {
      const el = document.querySelector(s).closest('[data-glass-host]')
      return { ready: el.hasAttribute('data-glass-ready'), background: getComputedStyle(el).backgroundColor }
    }, body('item-archive'))
    ok(!css.ready && !/, 0\)$|transparent/.test(css.background), 'keeps its CSS look without WebGL2', JSON.stringify(css))
  }

  // A reveal: the word comes in under the pointer, and goes again.
  const rest = await bodyWidth('item-back')
  await show(page, body('item-back'))
  await page.hover(body('item-back'), { timeout: SLOW })
  ok(await until(page, ([s, was]) => document.querySelector(s).closest('[data-glass-host]').getBoundingClientRect().width > was + 30, [body('item-back'), rest], SLOW), 'an icon with a `reveal` shows its word under the pointer', `${rest} -> ${await bodyWidth('item-back')}`)
  await page.mouse.move(2, 2)
  ok(await until(page, ([s, was]) => Math.abs(document.querySelector(s).closest('[data-glass-host]').getBoundingClientRect().width - was) < 2, [body('item-back'), rest], SLOW), 'and takes it away again', `${rest} -> ${await bodyWidth('item-back')}`)
  const open = await page.evaluate((s) => getComputedStyle(document.querySelector(s)).getPropertyValue('--glass-open').trim(), body('item-archive'))
  const wide = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().width, body('item-archive'))
  ok(open === '1' && wide > 70, '`--glass-open: 1` keeps the word shown where there is room', `--glass-open ${open}, ${wide}px wide`)

  // The toolbar: one tab stop, the arrow keys move through it and wrap.
  const stops = await page.evaluate((s) => [...document.querySelectorAll(`${s} button`)].filter((el) => el.tabIndex === 0).length, message)
  ok(stops === 1, 'has one tab stop for the whole toolbar', `${stops}`)
  await page.focus(body('item-back'))
  const order = []
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('ArrowRight')
    order.push(await active(page))
  }
  ok(order.join() === 'item-archive,item-report,item-snooze,item-more,item-back', 'the arrow keys move through the items and wrap round', order.join())
  await page.keyboard.press('End')
  const end = await active(page)
  await page.keyboard.press('Home')
  ok(end === 'item-more' && (await active(page)) === 'item-back', 'End and Home go to the last and the first item', `${end}, ${await active(page)}`)
  ok(await until(page, ([s, was]) => document.querySelector(s).closest('[data-glass-host]').getBoundingClientRect().width > was + 30, [body('item-back'), rest], SLOW), 'the keyboard\'s focus shows the word too')
  await page.evaluate(() => document.activeElement.blur())

  // Sizes and a disabled item that stays in reach.
  const heights = await page.evaluate(() => ['sm', 'md', 'lg'].map((size) => Math.round(document.querySelector(`[aria-label="Edit ${size}"]`).getBoundingClientRect().height)))
  ok(heights.join() === '32,40,48', 'sm, md and lg are 32, 40 and 48 px tall', heights.join())
  const edit = '[aria-label="Edit md"]'
  await show(page, edit)
  await page.focus(`${edit} button`)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  const paste = await page.evaluate(() => ({ text: document.activeElement.textContent.trim(), disabled: document.activeElement.getAttribute('aria-disabled') ?? document.activeElement.disabled }))
  ok(paste.text === 'Paste' && String(paste.disabled) === 'true', 'a disabled item is marked and the arrow keys still reach it', JSON.stringify(paste))
  await page.evaluate(() => document.activeElement.blur())

  // A vertical group: the buttons count, the arrow keys go down, the limit disables the button.
  const stack = q('group-vertical')
  await show(page, stack)
  const stacked = await page.evaluate((s) => {
    const el = document.querySelector(s)
    const box = el.getBoundingClientRect()
    return { orientation: el.getAttribute('aria-orientation'), tall: box.height > box.width * 2 }
  }, stack)
  ok(stacked.orientation === 'vertical' && stacked.tall, 'a vertical group is stacked', JSON.stringify(stacked))
  const zoom = () => text(page, q('zoom'))
  await press(page, q('zoom-in'))
  await press(page, q('zoom-in'))
  ok((await zoom()) === '5', 'its buttons work', `zoom ${await zoom()}`)
  const limit = await page.evaluate((s) => {
    const el = document.querySelector(s)
    return { disabled: el.getAttribute('aria-disabled') ?? String(el.disabled), box: el.getBoundingClientRect() }
  }, q('zoom-in'))
  await page.mouse.click(limit.box.x + limit.box.width / 2, limit.box.y + limit.box.height / 2)
  ok(limit.disabled === 'true' && (await zoom()) === '5', 'a button at its limit is disabled and does nothing', `${limit.disabled}, zoom ${await zoom()}`)
  await page.focus(q('zoom-out'))
  await page.keyboard.press('ArrowUp')
  ok((await active(page)) === 'zoom-in', 'the up and down arrow keys move through a vertical group', await active(page))
  await page.evaluate(() => document.activeElement.blur())
  for (let i = 0; i < 4; i++) await press(page, q('zoom-out'))
  ok((await zoom()) === '1', 'it goes back down', `zoom ${await zoom()}`)

  // The group is a menu's anchor.
  const trigger = q('item-more')
  const menu = q('group-menu')
  await show(page, message)
  if (mode === 'glass') await shoot(page, q('family-group'), join(out, 'buttons-group.png'))
  if (mode === 'plain') await shoot(page, q('family-group'), join(out, 'buttons-group-fallback.png'))
  await press(page, trigger)
  const menuOpen = await until(page, ([m, glass]) => {
    const el = document.querySelector(m)
    if (!el?.hasAttribute('data-open')) return false
    if (!glass) return el.hasAttribute('data-glass-off') && getComputedStyle(el.querySelector('[role=menuitem]')).opacity === '1'
    const canvas = el.querySelector('canvas')
    if (!canvas?.width || el.hasAttribute('data-glass-off')) return false
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
    return false
  }, [menu, mode !== 'plain'], SLOW)
  ok(menuOpen, mode === 'plain' ? 'its dots open the menu as a plain frosted list' : 'a button in the group opens the menu, drawn as glass')
  const items = await page.evaluate((m) => document.querySelectorAll(`${m} [role=menuitem]`).length, menu)
  ok(items === 4 && (await attr(page, trigger, 'aria-expanded')) === 'true', 'the menu has its four items and the button says it is expanded', `${items} items`)
  if (mode === 'glass') {
    await until(page, (m) => getComputedStyle(document.querySelector(`${m} [role=menuitem]`)).opacity === '1', menu, SLOW)
    await page.waitForTimeout(1500)
    await page.screenshot({ path: join(out, 'buttons-group-menu.png') })
  }
  await page.click(`${menu} [role=menuitem]:has-text("Add label")`, { timeout: SLOW })
  ok(await until(page, () => document.querySelector('[data-probe=group-said]').textContent === 'Add label' && !document.querySelector('[data-probe=group-menu]'), null, SLOW), 'choosing an item runs it and closes the menu', await text(page, q('group-said')))
  ok(await until(page, ([t, glass]) => document.activeElement === document.querySelector(t) && (!glass || (!document.querySelector(t).closest('[data-glass-host]').hasAttribute('data-glass-morphing') && document.querySelector(t).closest('[data-glass-host]').hasAttribute('data-glass-ready'))), [trigger, mode !== 'plain'], SLOW), mode === 'plain' ? 'focus returns to the button' : 'focus returns to the button and the group is glass again')

  // The keyboard: the arrow down opens it, Escape closes it.
  await page.focus(trigger)
  await page.keyboard.press('ArrowDown')
  ok(await until(page, (m) => document.querySelector(m)?.hasAttribute('data-open'), menu, SLOW), 'the arrow down opens the menu from the keyboard')
  await page.keyboard.press('Escape')
  ok(await until(page, (t) => !document.querySelector('[data-probe=group-menu]') && document.activeElement === document.querySelector(t), trigger, SLOW), 'Escape closes it and focus goes back to the button')
  await page.evaluate(() => document.activeElement.blur())
}

// ---------------------------------------------------------------------------------------------
// GlassSlideToConfirm

async function slides({ page, check, until, out, label }, mode) {
  const ok = (cond, name, detail) => check(cond, `${label}: GlassSlideToConfirm ${name}`, detail)
  const send = slider('slide-send')
  const stop = slider('slide-stop')
  const fails = slider('slide-fails')
  const sent = () => text(page, q('slide-sent'))
  const stopped = () => text(page, q('slide-stopped'))
  const value = (s) => attr(page, s, 'aria-valuenow')
  await show(page, send)

  const start = await page.evaluate((s) => {
    const el = document.querySelector(s)
    return {
      min: el.getAttribute('aria-valuemin'),
      max: el.getAttribute('aria-valuemax'),
      now: el.getAttribute('aria-valuenow'),
      label: el.querySelector('[data-glass-slide=label]').textContent.trim(),
      canvasFirst: el.firstElementChild?.tagName === 'CANVAS',
      moving: el.hasAttribute('data-glass-moving'),
      disc: getComputedStyle(el.querySelector('[data-glass-slide=disc]')).opacity,
    }
  }, send)
  ok(start.min === '0' && start.max === '100' && +start.now <= 15 && start.label.startsWith('Slide to send $240') && start.canvasFirst, 'is a slider from 0 to 100 with its label and its canvas first (an idle hint may nudge the thumb a little)', JSON.stringify(start))
  if (mode === 'glass') {
    ok(start.moving && start.disc === '0', 'draws glass for its thumb: the white disc steps aside', JSON.stringify({ moving: start.moving, disc: start.disc }))
    await shoot(page, q('family-slide'), join(out, 'buttons-slide.png'))
  } else {
    ok(!start.moving && start.disc === '1', 'keeps its white disc where no glass is drawn', JSON.stringify({ moving: start.moving, disc: start.disc }))
    if (mode === 'plain') await shoot(page, q('family-slide'), join(out, 'buttons-slide-fallback.png'))
  }

  // Let go early: it goes home and confirms nothing.
  if (mode !== 'still') {
    await drag(page, send, { to: 0.45, release: false })
    const held = await page.evaluate((s) => {
      const el = document.querySelector(s)
      const canvas = el.querySelector(':scope > canvas')
      let painted = false
      if (canvas?.width && canvas.height) {
        const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) painted = true
      }
      return { traveling: el.hasAttribute('data-glass-traveling'), now: +el.getAttribute('aria-valuenow'), fill: getComputedStyle(el.querySelector('[data-glass-slide=fill]')).visibility, painted }
    }, send)
    ok(held.now > 10 && held.now < 90 && held.fill === 'visible', 'the thumb follows the pointer and pulls its fill', JSON.stringify(held))
    if (mode === 'glass') ok(held.painted && held.traveling, 'the lens is drawn under the finger', JSON.stringify(held))
    await page.mouse.up()
    ok(await until(page, (s) => document.querySelector(s).getAttribute('aria-valuenow') === '0' && !document.querySelector(s).hasAttribute('data-glass-traveling'), send, SLOW), 'let go early, it springs back')
    ok((await phase(page, send)) === 'idle' && (await sent()) === '0', 'and confirms nothing', `${await phase(page, send)}, sent ${await sent()}`)

    // All the way: pending, then success.
    await watch(page, send)
    await drag(page, send, { release: false })
    await page.mouse.up()
  } else {
    await watch(page, send)
    await page.focus(send)
    await page.keyboard.press('End')
  }
  ok(await went(until, page, send, 'idle>pending>success'), 'taken to the end it is pending, then it succeeds', await states(page, send))
  const pending = await during(page, send, 'pending')
  ok(pending?.busy === 'true' && pending?.disabled === 'true', 'is busy while it confirms', JSON.stringify(pending))
  const done = await page.evaluate((s) => {
    const el = document.querySelector(s)
    return { now: el.getAttribute('aria-valuenow'), text: el.getAttribute('aria-valuetext'), status: el.querySelector('[role=status]').textContent.trim() }
  }, send)
  ok(done.now === '100' && done.text === 'Sent' && done.status === 'Sent', 'it reads 100, says Sent and announces it', JSON.stringify(done))
  ok((await sent()) === '1', 'onConfirm ran once', `sent ${await sent()}`)
  if (mode === 'glass') {
    ok(await until(page, (s) => document.querySelector(s).getAttribute('d') === 'M4.5 12.75L10.5 18.75L19.5 5.25', `${send} [data-glass-slide=ink]`, SLOW), 'its chevron turns into a check', await attr(page, `${send} [data-glass-slide=ink]`, 'd'))
    await page.waitForTimeout(1000)
    await page.screenshot({ path: join(out, 'buttons-slide-sent.png') })
  }

  // The keyboard: the arrow keys move it in tenths, End confirms.
  await show(page, stop)
  await page.focus(stop)
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
  ok(await until(page, (s) => +document.querySelector(s).getAttribute('aria-valuenow') >= 20 && +document.querySelector(s).getAttribute('aria-valuenow') <= 40, stop, SLOW), 'the arrow keys move the thumb in tenths', await value(stop))
  await page.keyboard.press('Home')
  ok(await until(page, (s) => document.querySelector(s).getAttribute('aria-valuenow') === '0', stop, SLOW), 'Home takes it back to the start')
  await watch(page, stop)
  if (mode === 'still') {
    await page.keyboard.press('End')
    ok(await went(until, page, stop, 'success'), 'End confirms at once', await states(page, stop))
  } else {
    // Holding Space or Enter glides the thumb to the end.
    await page.keyboard.down('Enter')
    const glided = await went(until, page, stop, 'success', 120_000)
    await page.keyboard.up('Enter')
    ok(glided, 'holding Enter glides the thumb to the end and confirms', await states(page, stop))
  }
  ok((await stopped()) === '1', 'onConfirm ran once', `stopped ${await stopped()}`)
  ok(await went(until, page, stop, 'success>idle'), 'with resetAfter it opens again by itself', await states(page, stop))
  // The track opens first and the thumb goes home: End is taken once it is back.
  let again = false
  for (let i = 0; i < 40 && !again; i++) {
    await page.keyboard.press('End')
    again = await until(page, () => document.querySelector('[data-probe=slide-stopped]').textContent === '2', null, 3_000)
  }
  ok(again, 'and takes End again once it is back', `stopped ${await stopped()}`)
  ok(await until(page, (s) => document.querySelector(s).dataset.state === 'idle', stop, SLOW), 'then opens again')

  // A failing confirm: the error label, the error handed on, ready to try again.
  await show(page, fails)
  await page.focus(fails)
  await page.keyboard.press('End')
  ok(await until(page, () => document.querySelector('[data-probe=slide-refused]').textContent === 'Declined', null, SLOW), 'a failing confirm calls onConfirmError with its error', await text(page, q('slide-refused')))
  ok(await until(page, (s) => document.querySelector(s).dataset.state === 'idle' && document.querySelector(s).getAttribute('aria-valuenow') === '0', fails, SLOW), 'and goes back to idle')
  const failed = await page.evaluate((s) => {
    const label = document.querySelector(`${s} [data-glass-slide=label]`)
    return { text: label.textContent.trim(), red: /text-red-600/.test(label.className) }
  }, fails)
  ok(failed.text === 'Declined, slide to retry' && failed.red, 'its error label shows in red', JSON.stringify(failed))

  // A disabled slider is not moved by anything.
  const locked = slider('slide-disabled')
  const before = await sent()
  await drag(page, locked)
  await page.waitForTimeout(500)
  ok((await attr(page, locked, 'aria-disabled')) === 'true' && (await value(locked)) === '0' && (await sent()) === before, 'a disabled slider stays where it is', `${await value(locked)}, sent ${await sent()}`)
}

// ---------------------------------------------------------------------------------------------

export async function withGlass(context) {
  await badges(context, 'glass')
  await actions(context, 'glass')
  await groups(context, 'glass')
  await slides(context, 'glass')
}

export async function withoutGlass(context) {
  await badges(context, 'plain')
  await actions(context, 'plain')
  await groups(context, 'plain')
  await slides(context, 'plain')
}

export async function reducedMotion(context) {
  await badges(context, 'still')
  await actions(context, 'still')
  await groups(context, 'still')
  await slides(context, 'still')
}
