// RangeSlider, Switch, Checkbox and Icon (src/routes/demos/30-controls.svelte). Each control draws
// on a canvas of its own, through the controls' renderer (a second WebGL2 context), so what is
// asserted here is what a person sees and does: the canvas has glass on it, a drag, a key or a click
// changes the value, and the control says so in the ARIA state a screen reader reads.
import { join } from 'node:path'

const at = (name) => `[data-probe=${name}]`

/** In the page: does a canvas have anything painted on it, and a number that changes when its picture does. */
async function helpers(page) {
  await page.evaluate(() => {
    const pixels = (canvas) => (canvas.width && canvas.height ? canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data : new Uint8ClampedArray())
    window.__painted = (canvas) => {
      const data = pixels(canvas)
      for (let i = 3; i < data.length; i += 4) if (data[i]) return true
      return false
    }
    window.__picture = (selector) => {
      const data = pixels(document.querySelector(selector).querySelector('canvas'))
      let sum = 0
      for (let i = 0; i < data.length; i += 3) sum = (sum * 31 + data[i]) % 2147483647
      return sum
    }
  })
}

const picture = (page, selector) => page.evaluate((s) => window.__picture(s), selector)
const changed = (page, selector, before, timeout = 15_000) => page.waitForFunction(([s, b]) => window.__picture(s) !== b, [selector, before], { timeout }).then(() => true, () => false)
const show = (page, selector) => page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), selector)
const text = (page, selector) => page.locator(selector).textContent()
const attribute = (page, selector, name) => page.locator(selector).getAttribute(name)

/** Every canvas in the demo, with the name of the nearest [data-probe] around it. */
const canvases = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-probe=controls] canvas')].map((canvas, i) => ({
      i,
      name: canvas.closest('[data-probe]:not([data-probe=controls])')?.getAttribute('data-probe') ?? 'controls',
      painted: window.__painted(canvas),
    })),
  )

async function everyCanvasPainted(page, check, until, label) {
  await helpers(page)
  const count = (await canvases(page)).length
  for (let i = 0; i < count; i++) {
    await page.evaluate((n) => document.querySelectorAll('[data-probe=controls] canvas')[n].scrollIntoView({ block: 'center' }), i)
    await until(page, (n) => window.__painted(document.querySelectorAll('[data-probe=controls] canvas')[n]), i, 8_000)
  }
  const all = await canvases(page)
  const blank = all.filter((c) => !c.painted)
  check(all.length === 16 && blank.length === 0, `${label}: every control's canvas has glass painted on it`, `${all.length - blank.length}/${all.length}${blank.length ? `, blank: ${blank.map((c) => `${c.name}#${c.i}`).join(', ')}` : ''}`)
}

async function slider({ page, check, until, out, label }) {
  const thumb = `${at('slider')} input[role=slider]`
  const track = `${at('slider')} [data-slot=slider-track]`
  await show(page, at('slider'))
  await page.locator(thumb).focus()
  check((await page.getByRole('slider', { name: 'Brightness' }).count()) === 1, `${label}: the slider is named by its label`)
  check((await attribute(page, thumb, 'aria-valuetext')) === '40' && (await page.locator(thumb).inputValue()) === '40', `${label}: the slider announces its value (aria-valuetext)`, await attribute(page, thumb, 'aria-valuetext'))

  const before = await picture(page, at('slider'))
  await page.keyboard.press('ArrowRight')
  const stepped = await until(page, () => document.querySelector('[data-probe=slider-bound]').textContent === '41')
  check(await until(page, () => document.querySelector('[data-probe=slider-heard]').textContent === 'Brightness 41'), `${label}: onChange is called with the new value`)
  check(stepped && (await attribute(page, thumb, 'aria-valuetext')) === '41' && (await text(page, `${at('slider')} .tabular-nums`)) === '41', `${label}: ArrowRight steps the slider to 41, and the bound value, the readout and aria-valuetext follow`)
  if (label !== 'no webgl2') check(await changed(page, at('slider'), before), `${label}: the glass thumb moves when the value changes by key`)
  await page.keyboard.press('Shift+ArrowRight')
  check(await until(page, () => document.querySelector('[data-probe=slider-bound]').textContent === '51'), `${label}: Shift+ArrowRight steps by a tenth of the range`)
  await page.keyboard.press('Home')
  await page.keyboard.press('End')
  check(await until(page, () => document.querySelector('[data-probe=slider-bound]').textContent === '100'), `${label}: Home and End go to the ends`)
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  check(await until(page, () => document.querySelector('[data-probe=slider-bound]').textContent === '1'), `${label}: the slider steps from where it is`)

  const rect = await page.locator(track).boundingBox()
  const y = rect.y + rect.height / 2
  // Press the glass, drag it right.
  const from = rect.x + (rect.width * 1) / 100
  await page.mouse.move(from, y)
  await page.mouse.down()
  await page.mouse.move(from + rect.width * 0.2, y, { steps: 6 })
  await page.mouse.move(from + rect.width * 0.4, y, { steps: 6 })
  const held = await text(page, at('slider-bound'))
  if (label === 'webgl2') {
    await page.waitForTimeout(1500)
    await page.locator(at('slider')).screenshot({ path: join(out, 'controls-slider-held.png') })
  }
  await page.mouse.up()
  const dragged = Number(await text(page, at('slider-bound')))
  check(Number(held) > 30 && Math.abs(dragged - Number(held)) <= 1, `${label}: dragging the thumb sets the value`, `1 -> ${held}`)
  // Press the track away from the glass: the value jumps there.
  await page.mouse.click(rect.x + rect.width * 0.8, y)
  const jumped = await until(page, () => Math.abs(Number(document.querySelector('[data-probe=slider-bound]').textContent) - 80) <= 1)
  check(jumped, `${label}: pressing the track brings the value there`, await text(page, at('slider-bound')))
  check(Number(await page.locator(thumb).inputValue()) === Number(await text(page, at('slider-bound'))), `${label}: the input a form reads has the dragged value`)

  const outside = await picture(page, at('slider'))
  await page.click(at('slider-set'))
  const followed = await until(page, () => document.querySelector('[data-probe=slider] input[role=slider]').getAttribute('aria-valuetext') === '90' && document.querySelector('[data-probe=slider] .tabular-nums').textContent === '90')
  check(followed, `${label}: a value set from outside moves the slider, its readout and aria-valuetext`)
  if (label !== 'no webgl2') check(await changed(page, at('slider'), outside), `${label}: and the glass thumb follows it`)

  // A touch on the track that the page takes for a scroll (pointercancel) leaves the value as it was before the touch.
  const touch = await page.context().newCDPSession(page)
  const box = await page.locator(track).boundingBox()
  const point = { x: box.x + box.width * 0.2, y: box.y + box.height / 2 }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  const pressed = await until(page, () => Math.abs(Number(document.querySelector('[data-probe=slider-bound]').textContent) - 20) <= 2)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
  const restored = await until(page, () => document.querySelector('[data-probe=slider-bound]').textContent === '90')
  check(pressed && restored, `${label}: a touch the page takes for a scroll puts the value back`, await text(page, at('slider-bound')))
  await touch.detach()

  const sizes = await page.evaluate(() => ['slider-sm', 'slider', 'slider-lg', 'slider-xl'].map((s) => Math.round(document.querySelector(`[data-probe=${s}] [data-slot=slider-track]`).getBoundingClientRect().height)))
  check(sizes.every((h, i) => i === 0 || h > sizes[i - 1]), `${label}: the sizes sm, md, lg and xl grow`, sizes.join(', '))
  const stepped10 = await (async () => {
    await page.locator(`${at('slider-range')} input[role=slider]`).focus()
    await page.keyboard.press('ArrowRight')
    return until(page, () => document.querySelector('[data-probe=slider-range] input[role=slider]').getAttribute('aria-valuetext') === '160')
  })()
  check(stepped10, `${label}: min, max and step are the slider's`)

  await show(page, at('slider'))
  await page.locator(at('slider')).screenshot({ path: join(out, 'controls-slider.png') })
}

async function toggle({ page, check, until, out, label }) {
  const el = `${at('switch')} [role=switch]`
  const state = () => attribute(page, el, 'aria-checked')
  await show(page, at('switch'))
  check((await state()) === 'true' && (await page.getByRole('switch', { name: 'Notifications' }).count()) === 1, `${label}: the switch is named by its label and starts on (aria-checked)`)

  const before = await picture(page, at('switch'))
  await page.click(el)
  check(await until(page, () => document.querySelector('[data-probe=switch] [role=switch]').getAttribute('aria-checked') === 'false' && document.querySelector('[data-probe=switch-bound]').textContent === 'off'), `${label}: clicking the switch turns it off, aria-checked and the bound value follow`)
  if (label !== 'no webgl2') check(await changed(page, at('switch'), before), `${label}: the knob moves across the track`)
  await page.click(el)
  check(await until(page, () => document.querySelector('[data-probe=switch] [role=switch]').getAttribute('aria-checked') === 'true'), `${label}: clicking it again turns it on`)
  await page.locator(el).focus()
  await page.keyboard.press('Space')
  check(await until(page, () => document.querySelector('[data-probe=switch] [role=switch]').getAttribute('aria-checked') === 'false'), `${label}: Space turns it off`)
  await page.click(`${at('switch')} label`)
  check(await until(page, () => document.querySelector('[data-probe=switch] [role=switch]').getAttribute('aria-checked') === 'true'), `${label}: clicking its label turns it on`)

  // Hold the knob and drag it across: off, then on again.
  const rect = await page.locator(el).boundingBox()
  const y = rect.y + rect.height / 2
  await page.mouse.move(rect.x + rect.width * 0.8, y)
  await page.mouse.down()
  await page.mouse.move(rect.x + rect.width * 0.5, y, { steps: 4 })
  await page.waitForTimeout(250)
  await page.mouse.move(rect.x + rect.width * 0.1, y, { steps: 4 })
  await page.waitForTimeout(250)
  await page.mouse.up()
  check(await until(page, () => document.querySelector('[data-probe=switch] [role=switch]').getAttribute('aria-checked') === 'false'), `${label}: dragging the knob to the left end turns it off`)
  await page.keyboard.press('Space')
  check(await until(page, () => document.querySelector('[data-probe=switch] [role=switch]').getAttribute('aria-checked') === 'true'), `${label}: a key still works after a drag (the pointer's toggle is not left over)`)
  check((await text(page, at('switch-bound'))) === 'on', `${label}: bind:checked follows`)

  const outside = await picture(page, at('switch'))
  await page.click(at('switch-set'))
  check(await until(page, () => document.querySelector('[data-probe=switch] [role=switch]').getAttribute('aria-checked') === 'false'), `${label}: a state set from outside flips the switch`)
  if (label !== 'no webgl2') check(await changed(page, at('switch'), outside), `${label}: and its knob follows`)

  const disabled = `${at('switch-disabled')} [role=switch]`
  await show(page, at('switch-disabled'))
  await page.locator(disabled).click({ force: true })
  check((await attribute(page, disabled, 'aria-checked')) === 'true' && (await page.locator(disabled).isDisabled()), `${label}: a disabled switch stays as it is`)
  const sides = await page.evaluate(() => ({ label: document.querySelector('[data-probe=switch-left] label').getBoundingClientRect().x, control: document.querySelector('[data-probe=switch-left] [role=switch]').getBoundingClientRect().x }))
  check(sides.label < sides.control, `${label}: labelSide left puts the label before the switch`, JSON.stringify(sides))

  await show(page, at('switch'))
  await page.locator(at('switch')).screenshot({ path: join(out, 'controls-switch.png') })
  await show(page, at('switches'))
  await page.locator(at('switches')).screenshot({ path: join(out, 'controls-switches.png') })
}

async function checkbox({ page, check, until, out, label }) {
  const el = `${at('checkbox')} [role=checkbox]`
  const state = () => attribute(page, el, 'aria-checked')
  await show(page, at('checkbox'))
  check((await state()) === 'true' && (await page.getByRole('checkbox', { name: 'Remember this device' }).count()) === 1, `${label}: the checkbox is named by its label and starts checked (aria-checked)`)

  const before = await picture(page, at('checkbox'))
  await page.click(el)
  check(await until(page, () => document.querySelector('[data-probe=checkbox] [role=checkbox]').getAttribute('aria-checked') === 'false' && document.querySelector('[data-probe=checkbox-bound]').textContent === 'unchecked'), `${label}: clicking the checkbox unchecks it, aria-checked and the bound value follow`)
  if (label !== 'no webgl2') check(await changed(page, at('checkbox'), before), `${label}: the mark leaves the box`)
  await page.locator(el).focus()
  await page.keyboard.press('Space')
  check(await until(page, () => document.querySelector('[data-probe=checkbox] [role=checkbox]').getAttribute('aria-checked') === 'true'), `${label}: Space checks it`)
  await page.click(`${at('checkbox')} label`)
  check(await until(page, () => document.querySelector('[data-probe=checkbox] [role=checkbox]').getAttribute('aria-checked') === 'false'), `${label}: clicking its label unchecks it`)
  check((await text(page, at('checkbox-bound'))) === 'unchecked', `${label}: bind:checked follows`)

  const circle = `${at('checkbox-circle')} [role=checkbox]`
  await show(page, at('checkbox-circle'))
  await page.click(circle)
  check(await until(page, () => document.querySelector('[data-probe=checkbox-circle] [role=checkbox]').getAttribute('aria-checked') === 'true'), `${label}: a circle checkbox checks too`)
  check((await page.locator(circle).evaluate((b) => getComputedStyle(b).borderTopLeftRadius)) === `${(await page.locator(circle).boundingBox()).width / 2}px`, `${label}: the circle is round`)
  const disabled = `${at('checkbox-disabled')} [role=checkbox]`
  const wasChecked = await attribute(page, disabled, 'aria-checked')
  await page.locator(disabled).click({ force: true })
  check((await attribute(page, disabled, 'aria-checked')) === wasChecked && (await page.locator(disabled).isDisabled()), `${label}: a disabled checkbox stays as it is`)

  await show(page, at('checkbox'))
  await page.locator(at('checkbox')).screenshot({ path: join(out, 'controls-checkbox.png') })
  await show(page, at('checkboxes'))
  await page.locator(at('checkboxes')).screenshot({ path: join(out, 'controls-checkboxes.png') })
}

async function form({ page, check, until, label }) {
  await show(page, at('controls-form'))
  await page.click(at('controls-submit'))
  check(await until(page, () => document.querySelector('[data-probe=controls-submitted]').textContent === 'level=70&wifi=on'), `${label}: a form reads the slider's value and an on switch, and leaves an unchecked checkbox out`, await text(page, at('controls-submitted')))
  await page.click(`${at('controls-form')} label:has-text("Agree")`)
  await page.click(`${at('controls-form')} label:has-text("Wi-Fi")`)
  await page.click(at('controls-submit'))
  check(await until(page, () => document.querySelector('[data-probe=controls-submitted]').textContent === 'level=70&agree=on'), `${label}: a checked box is in the form, an off switch is not`, await text(page, at('controls-submitted')))
}

async function icons({ page, check, out, label }) {
  await show(page, at('icons'))
  const shown = await page.evaluate(() => [...document.querySelectorAll('[data-probe=icons] svg')].map((svg) => ({ size: svg.getBoundingClientRect().width, hidden: svg.getAttribute('aria-hidden'), marks: svg.querySelectorAll('path, circle').length })))
  check(shown.length === 13 && shown.every((s) => s.size === 22 && s.hidden === 'true' && s.marks > 0), `${label}: Icon draws each of its 13 shapes at the size asked, hidden from screen readers`, `${shown.length} icons`)
  await page.locator(at('icons')).screenshot({ path: join(out, 'controls-icons.png') })
}

export async function withGlass(context) {
  const { page, check, out } = context
  await everyCanvasPainted(page, check, context.until, context.label)
  await slider(context)
  await toggle(context)
  await checkbox(context)
  await form(context)
  await icons(context)
  await show(page, at('controls-dark'))
  await page.locator(at('controls-dark')).screenshot({ path: join(out, 'controls-dark.png') })
  await show(page, at('controls'))
  await page.locator(at('controls')).screenshot({ path: join(out, 'controls.png') })
}

export async function withoutGlass(context) {
  const { page, check, out, label } = context
  await helpers(page)
  await page.waitForTimeout(500)
  const all = await canvases(page)
  check(all.length === 16 && all.every((c) => !c.painted), `${label}: no control has glass on it`, `${all.filter((c) => c.painted).length}/${all.length} painted`)
  const laidOut = await page.evaluate(() => {
    const box = (selector) => document.querySelector(selector).getBoundingClientRect()
    return {
      slider: box('[data-probe=slider] [data-slot=slider-track]').width,
      switch: box('[data-probe=switch] [role=switch]').width,
      checkbox: box('[data-probe=checkbox] [role=checkbox]').width,
      label: getComputedStyle(document.querySelector('[data-probe=switch] label span')).visibility,
    }
  })
  check(laidOut.slider > 200 && laidOut.switch > 50 && laidOut.checkbox > 15 && laidOut.label === 'visible', `${label}: each control keeps its place and its label`, JSON.stringify(laidOut))
  await slider(context)
  await toggle(context)
  await checkbox(context)
  await form(context)
  await icons(context)
  await show(page, at('controls'))
  await page.locator(at('controls')).screenshot({ path: join(out, 'controls-fallback.png') })
}

export async function reducedMotion(context) {
  const { page, check, until, label } = context
  await everyCanvasPainted(page, check, until, label)
  await helpers(page)
  const before = await picture(page, at('switch'))
  await show(page, at('switch'))
  await page.click(`${at('switch')} [role=switch]`)
  check(await until(page, () => document.querySelector('[data-probe=switch] [role=switch]').getAttribute('aria-checked') === 'false') && (await changed(page, at('switch'), before)), `${label}: the switch turns off and its knob jumps`)
  await show(page, at('slider'))
  await page.locator(`${at('slider')} input[role=slider]`).focus()
  const slid = await picture(page, at('slider'))
  await page.keyboard.press('ArrowRight')
  check((await until(page, () => document.querySelector('[data-probe=slider-bound]').textContent === '41')) && (await changed(page, at('slider'), slid)), `${label}: the slider steps and its thumb follows`)
  await show(page, at('checkbox'))
  const box = await picture(page, at('checkbox'))
  await page.click(`${at('checkbox')} [role=checkbox]`)
  check((await until(page, () => document.querySelector('[data-probe=checkbox] [role=checkbox]').getAttribute('aria-checked') === 'false')) && (await changed(page, at('checkbox'), box)), `${label}: the checkbox unchecks and its mark goes`)
}
