// The adapters (src/routes/demos/60-adapters.svelte): glass put on plain elements and bits-ui
// components by attachments. What is asserted is what a person sees and does: each element is
// drawn as glass, it still answers its clicks and keys, the keyboard focus ring survives the
// glass, and without WebGL2 every element keeps its own look and still works.
import { join } from 'node:path'

const at = (name) => `[data-probe=${name}]`
const show = (page, selector) => page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), selector)
const ready = (page, until, selector, timeout) => until(page, (s) => document.querySelector(s)?.hasAttribute('data-glass-ready') ?? false, selector, timeout)
const HOSTS = { switch: at('adapter-switch'), slider: at('adapter-slider'), track: at('adapter-track'), field: at('adapter-field'), toast: `${at('adapter-toasts')} li` }

async function works({ page, check, until, label }) {
  await show(page, at('adapter-switch'))
  await page.click(at('adapter-switch'))
  check(await until(page, () => document.querySelector('[data-probe=adapter-switch-state]').textContent === 'on', undefined, 10_000), `${label}: the switch still flips on a click`)
  await page.click(at('adapter-switch'))
  await until(page, () => document.querySelector('[data-probe=adapter-switch-state]').textContent === 'off', undefined, 10_000)

  await page.locator(at('adapter-slider')).focus()
  await page.keyboard.press('ArrowRight')
  check(await until(page, () => document.querySelector('[data-probe=adapter-slider-value]').textContent === '45', undefined, 10_000), `${label}: the slider still steps on a key`)
  await page.keyboard.press('ArrowLeft')

  await page.click(`${at('adapter-segments')} [data-value=Month]`)
  check(await until(page, () => document.querySelector('[data-probe=adapter-segments] [data-value=Month]').getAttribute('aria-checked') === 'true', undefined, 10_000), `${label}: a segment is chosen on a click`)
  await page.click(`${at('adapter-segments')} [data-value=Week]`)

  await show(page, at('adapter-menu-trigger'))
  await page.click(at('adapter-menu-trigger'))
  check(await until(page, () => !!document.querySelector('[data-probe=adapter-menu][data-state=open]'), undefined, 10_000), `${label}: the menu opens`)
  await page.getByRole('menuitem', { name: 'Duplicate' }).click()
  check(await until(page, () => document.querySelector('[data-probe=adapter-menu-picked]').textContent === 'Duplicate' && !document.querySelector('[data-probe=adapter-menu]'), undefined, 15_000), `${label}: picking an item runs it and the menu closes`)

  await show(page, at('adapter-dialog-trigger'))
  await page.click(at('adapter-dialog-trigger'))
  check(await until(page, () => !!document.querySelector('[data-probe=adapter-dialog]'), undefined, 10_000), `${label}: the dialog opens`)
  await page.keyboard.press('Escape')
  check(await until(page, () => !document.querySelector('[data-probe=adapter-dialog]'), undefined, 15_000), `${label}: Escape closes the dialog`)
}

export async function withGlass(context) {
  const { page, check, until, out, label } = context
  for (const [name, selector] of Object.entries(HOSTS)) {
    await show(page, selector)
    check(await ready(page, until, selector, 20_000), `${label}: the ${name} is drawn as glass`)
  }
  await show(page, at('adapter-segments'))
  check(await until(page, () => !!document.querySelector('[data-probe=adapter-segments][data-glass-segments] canvas'), undefined, 20_000), `${label}: the segmented control has its lens`)

  await works(context)

  await page.getByRole('button', { name: 'Add a toast' }).click()
  check(await until(page, () => [...document.querySelectorAll('[data-probe=adapter-toasts] li')].length === 2 && [...document.querySelectorAll('[data-probe=adapter-toasts] li')].every((li) => li.hasAttribute('data-glass-ready')), undefined, 20_000), `${label}: a new toast is glass too`)

  await show(page, at('adapter-switch'))
  await page.locator(at('adapter-switch')).focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  const ring = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=adapter-switch]')
    return { focused: el.matches(':focus-visible'), shadow: getComputedStyle(el).boxShadow }
  })
  check(ring.focused && ring.shadow !== 'none', `${label}: a glass switch keeps its keyboard focus ring`, ring.shadow)

  await page.locator(`${at('adapter-field')} input`).focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  const ringed = await until(page, () => {
    const shadow = getComputedStyle(document.querySelector('[data-probe=adapter-field]'), '::after').boxShadow
    return shadow.includes('0px 0px 0px 1.5px') && !/(?:rgba\(0, 0, 0, 0\)|\/ 0\)) 0px 0px 0px 1\.5px/.test(shadow)
  }, undefined, 5_000)
  const field = await page.evaluate(() => getComputedStyle(document.querySelector('[data-probe=adapter-field]'), '::after').boxShadow)
  check(ringed, `${label}: a focused glass field draws its ring over the glass`, field)

  await page.click(at('adapter-menu-trigger'))
  const queued = await until(page, () => {
    const menu = document.querySelector('[data-probe=adapter-menu]')
    return !!menu?.hasAttribute('data-glass-menu') && !!menu.querySelector('[role=menuitemcheckbox][data-glass-item]') && !!document.querySelector('[data-probe=adapter-menu-trigger] > canvas')
  }, undefined, 15_000)
  check(queued, `${label}: the menu is glass out of its trigger, its checkbox item in the queue`)
  await page.keyboard.press('Escape')
  await until(page, () => !document.querySelector('[data-probe=adapter-menu]'), undefined, 15_000)

  await page.click(at('adapter-dialog-trigger'))
  check(await ready(page, until, at('adapter-dialog'), 20_000), `${label}: the dialog's content is a glass pane`)
  await page.keyboard.press('Meta+Period')
  check(await until(page, () => !document.querySelector('[data-probe=adapter-dialog]'), undefined, 15_000), `${label}: Command-Period cancels the dialog`)

  // The page behind glass that stays where it is: the glass shows the page that is there now.
  await show(page, at('adapter-behind'))
  await ready(page, until, at('adapter-behind'), 20_000)
  const tint = () => page.evaluate(() => {
    const canvas = document.querySelector('[data-probe=adapter-behind] > canvas')
    const [r, , b] = canvas.getContext('2d').getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data
    return { r, b }
  })
  const shows = (color) => until(page, (want) => {
    const canvas = document.querySelector('[data-probe=adapter-behind] > canvas')
    const [r, , b] = canvas.getContext('2d').getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data
    return want === 'red' ? r > b + 60 : b > r + 60
  }, color, 15_000)
  check(await shows('red'), `${label}: still glass refracts the page behind it`, JSON.stringify(await tint()))
  await page.waitForTimeout(1500)
  await page.evaluate(() => document.querySelector('[data-probe=adapter-behind-go]').click())
  check(await shows('blue'), `${label}: still glass follows when another page comes in behind it`, JSON.stringify(await tint()))

  // A page that never comes to rest behind it does not keep the glass waiting for good.
  await page.waitForTimeout(1000)
  const busy = await page.evaluate(async () => {
    const own = document.querySelector('[data-probe=adapter-behind] > canvas')
    const tick = document.querySelector('[data-probe=adapter-behind-tick]')
    const wide = document.querySelector('[data-probe=adapter-behind-ticks]')
    wide.style.cssText = 'inset:0;width:auto'
    const proto = CanvasRenderingContext2D.prototype
    const draw = proto.drawImage
    let draws = 0
    proto.drawImage = function (...args) { if (this.canvas === own) draws++; return draw.apply(this, args) }
    const go = setInterval(() => tick.click(), 90)
    await new Promise((done) => setTimeout(done, 4000))
    clearInterval(go)
    const during = draws
    // What an overlay in the body does is in front of the glass.
    await new Promise((done) => setTimeout(done, 1500))
    draws = 0
    const over = document.createElement('div')
    over.style.cssText = 'position:fixed;inset:0;pointer-events:none'
    over.innerHTML = '<div style="height:100%"></div>'
    document.body.append(over)
    for (let i = 0; i < 5; i++) { over.firstChild.className = `line-${i}`; await new Promise((done) => setTimeout(done, 250)) }
    over.remove()
    proto.drawImage = draw
    return { during, over: draws }
  })
  check(busy.during > 0, `${label}: glass over a page that keeps changing still follows it`, JSON.stringify(busy))
  check(busy.over === 0, `${label}: what an overlay over the glass does is not behind it`, JSON.stringify(busy))

  await show(page, at('adapter-playback'))
  await until(page, () => !!document.querySelector('[data-probe=adapter-playback] canvas'), undefined, 20_000)
  await page.waitForTimeout(1500)
  const draws = await page.evaluate(async () => {
    const own = document.querySelector('[data-probe=adapter-playback] canvas')
    const input = document.querySelector('[data-probe=adapter-playback-input]')
    const proto = CanvasRenderingContext2D.prototype
    const draw = proto.drawImage
    const frames = new Set()
    let frame = 0
    let on = true
    const count = () => { frame++; if (on) requestAnimationFrame(count) }
    requestAnimationFrame(count)
    proto.drawImage = function (...args) { if (this.canvas === own) frames.add(frame); return draw.apply(this, args) }
    const set = (v) => { input.value = String(v); input.dispatchEvent(new Event('input', { bubbles: true })) }
    const rest = (ms) => new Promise((done) => setTimeout(done, ms))
    set(0.7)
    for (let i = 1; i <= 5; i++) { await rest(300); set(0.7 + i * 0.01) }
    await rest(600)
    const moving = frames.size
    frames.clear()
    await rest(600)
    proto.drawImage = draw
    on = false
    return { moving, still: frames.size }
  })
  check(draws.moving > 0 && draws.moving <= 7 && draws.still === 0, `${label}: a playing slider is drawn once per position, and not between`, JSON.stringify(draws))

  await show(page, at('adapter-keep-shadow'))
  await ready(page, until, at('adapter-keep-shadow'), 20_000)
  const kept = await page.evaluate(() => getComputedStyle(document.querySelector('[data-probe=adapter-keep-shadow]')).boxShadow)
  check(kept !== 'none' && /rgba\(0, 0, 0, 0\.1|\/ 0\.1/.test(kept), `${label}: a host marked data-glass-keep-shadow keeps its own shadow`, kept.slice(-90))

  // A button in a dialog that lies over a button of the page: the two are not one body.
  await show(page, at('adapter-covered'))
  await ready(page, until, at('adapter-covered'), 20_000)
  await page.click(at('adapter-cover'))
  await ready(page, until, at('adapter-covering'), 20_000)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: join(out, 'adapters-covering.png') })
  const whole = await page.evaluate(() => {
    const host = document.querySelector('[data-probe=adapter-covering]')
    const canvas = host.querySelector(':scope > canvas')
    const [box, own] = [host.getBoundingClientRect(), canvas.getBoundingClientRect()]
    const over = document.querySelector('[data-probe=adapter-covered]').getBoundingClientRect()
    const ctx = canvas.getContext('2d')
    const holes = []
    for (let x = 0.15; x < 0.9; x += 0.05) {
      const px = ((box.x + x * box.width - own.x) / own.width) * canvas.width
      const py = ((box.y + box.height / 2 - own.y) / own.height) * canvas.height
      if (ctx.getImageData(px, py, 1, 1).data[3] < 250) holes.push(Math.round(x * 100))
    }
    return { overlap: over.x < box.right && over.right > box.x && over.y < box.bottom && over.bottom > box.y, holes }
  })
  check(whole.overlap && !whole.holes.length, `${label}: a dialog's button over a button of the page keeps its whole shape`, JSON.stringify(whole))
  await page.keyboard.press('Escape')

  await show(page, at('adapter-segments-dark'))
  await until(page, () => !!document.querySelector('[data-probe=adapter-segments-dark] canvas'), undefined, 20_000)
  await page.waitForTimeout(1500)
  await page.locator(at('adapter-segments-dark')).screenshot({ path: join(out, 'adapters-segments-dark.png') })
  await show(page, at('adapters'))
  await page.locator(at('adapters')).screenshot({ path: join(out, 'adapters.png') })
}

export async function withoutGlass(context) {
  const { page, check, out, label } = context
  await page.waitForTimeout(500)
  const glassed = await page.evaluate(() => document.querySelectorAll('[data-probe=adapters] [data-glass-ready]').length)
  check(glassed === 0, `${label}: no adapted element is drawn as glass`, `${glassed} drawn`)
  await works(context)
  await page.click(at('adapter-menu-trigger'))
  await page.waitForSelector(at('adapter-menu'))
  const menu = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=adapter-menu]')
    return { glass: el.hasAttribute('data-glass-menu'), background: getComputedStyle(el).backgroundColor }
  })
  check(!menu.glass && menu.background === 'rgb(255, 255, 255)', `${label}: the menu keeps its own look`, JSON.stringify(menu))
  await page.keyboard.press('Escape')
  await show(page, at('adapters'))
  await page.locator(at('adapters')).screenshot({ path: join(out, 'adapters-fallback.png') })
}

export async function reducedMotion(context) {
  await works(context)
}
