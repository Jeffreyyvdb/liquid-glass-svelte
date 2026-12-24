// The fields group: GlassTabs, GlassSelect, GlassInput (with GlassInputError), GlassSearch and
// GlassDateReel, on the demo's `src/routes/demos/20-fields.svelte`. Run by scripts/probe.mjs on the
// page the core scenarios used, with glass, without WebGL2 and with reduced motion. Assertions read
// what the page says (attributes, text, what is mounted), never frame times: WebGL in software draws
// a few frames a second, so every wait is long.

import { join } from 'node:path'

const LONG = 60_000

/** A canvas with something painted on it. */
const paintedCanvas = (canvas) => {
  if (!canvas || !canvas.width || !canvas.height) return false
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
  return false
}

/** The glass host around the element is ready and its own canvas has glass painted on it. */
const hostDrawn = (sel) => {
  const el = document.querySelector(sel)?.closest('[data-glass-host]')
  if (!el || !el.hasAttribute('data-glass-ready') || el.firstElementChild?.tagName !== 'CANVAS') return false
  const canvas = el.firstElementChild
  if (!canvas.width || !canvas.height) return false
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
  return false
}

/** A popup is open, drawn in glass (a canvas with pixels on it, first in the popup) and not switched off. */
const popupDrawn = (sel) => {
  const el = document.querySelector(sel)
  if (!el || !el.hasAttribute('data-open') || el.hasAttribute('data-glass-off')) return false
  const canvas = el.querySelector(':scope > canvas')
  if (!canvas || !canvas.width) return false
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
  return false
}

const centre = (page, sel) => page.evaluate((sel) => document.querySelector(sel).scrollIntoView({ block: 'center' }), sel)

/** The element's height has stopped changing (a spring that grows it has come to rest). */
async function settles(page, sel) {
  let last = -1
  for (const start = Date.now(); Date.now() - start < LONG; ) {
    const height = await page.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().height, sel)
    if (Math.abs(height - last) < 0.5) return true
    last = height
    await page.waitForTimeout(1500)
  }
  return false
}

async function shot(page, out, name, sel) {
  await centre(page, sel)
  await page.screenshot({ path: join(out, `fields-${name}.png`) })
}

// ---------------------------------------------------------------------------------------------
// GlassTabs

async function tabs({ page, check, until, out, label }, mode) {
  const group = '[data-probe=tabs] [role=radiogroup]'
  await centre(page, group)

  if (mode === 'glass') {
    // Written down in the page: the lens is moving (the container says so), drawn while it moves, and settles.
    await page.evaluate(
      ([sel, paintedSrc]) => {
        const painted = new Function('canvas', `return (${paintedSrc})(canvas)`)
        const el = document.querySelector(sel)
        const log = (window.__tabsLens = [])
        const once = (word) => log.includes(word) || log.push(word)
        let looking = false
        const look = () => {
          if (!el.hasAttribute('data-glass-moving')) return void (looking = false)
          if (painted(el.querySelector(':scope > canvas'))) once('drawn')
          requestAnimationFrame(look)
        }
        new MutationObserver(() => {
          if (el.hasAttribute('data-glass-moving')) {
            once('moving')
            if (!looking) {
              looking = true
              look()
            }
          } else if (log.includes('moving')) once('settled')
        }).observe(el, { attributes: true, attributeFilter: ['data-glass-moving'] })
      },
      [group, paintedCanvas.toString()],
    )
  }

  await page.click(`${group} [role=radio]:has-text("Month")`)
  if (mode === 'glass') {
    check(await until(page, () => window.__tabsLens?.includes('settled'), null, LONG), `${label}: tabs: the lens travels to the tab that was clicked and settles`)
    const order = (await page.evaluate(() => window.__tabsLens)).join(', ')
    check(order === 'moving, drawn, settled', `${label}: tabs: the lens is glass while it travels`, order)
  }
  const chosen = await until(page, () => document.querySelector('[data-probe=tabs] [aria-checked=true]')?.textContent.trim() === 'Month' && document.querySelector('[data-probe=tabs-value]').textContent === 'month', null, LONG)
  check(chosen, `${label}: tabs: the clicked tab is chosen, and the bound value follows`)
  const lands = await page.evaluate(() => !!document.querySelector('[data-probe=tabs] [aria-checked=true] [data-glass-highlight]') && !document.querySelector('[data-probe=tabs] [role=radiogroup]').hasAttribute('data-glass-moving'))
  check(lands, `${label}: tabs: the highlight rests in the chosen tab`)

  await page.focus('[data-probe=tabs] [aria-checked=true]')
  await page.keyboard.press('ArrowRight')
  const next = await until(page, () => document.querySelector('[data-probe=tabs] [aria-checked=true]')?.textContent.trim() === 'Year' && document.querySelector('[data-probe=tabs-value]').textContent === 'year' && !!document.querySelector('[data-probe=tabs] [aria-checked=true] [data-glass-highlight]'), null, LONG)
  check(next, `${label}: tabs: ArrowRight moves the choice, and the lens with it, to the next tab`)
  await page.keyboard.press('ArrowLeft')
  check(await until(page, () => document.querySelector('[data-probe=tabs-value]').textContent === 'month' && !!document.querySelector('[data-probe=tabs] [aria-checked=true] [data-glass-highlight]') && document.activeElement === document.querySelector('[data-probe=tabs] [aria-checked=true]'), null, LONG), `${label}: tabs: ArrowLeft goes back, with focus on the chosen tab`)
  if (mode === 'glass') {
    // Dragged from Month to Day: the keys go on from Day.
    const box = (name) => page.locator(`${group} [role=radio]:has-text("${name}")`).boundingBox()
    const [from, to] = [await box('Month'), await box('Day')]
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 })
    await page.mouse.up()
    check(await until(page, () => document.querySelector('[data-probe=tabs-value]').textContent === 'day' && document.activeElement === document.querySelector('[data-probe=tabs] [aria-checked=true]') && document.activeElement.tabIndex === 0, null, LONG), `${label}: tabs: a drag chooses the option it ends on, and focus goes with it`)
    await page.keyboard.press('ArrowRight')
    check(await until(page, () => document.querySelector('[data-probe=tabs-value]').textContent === 'week', null, LONG), `${label}: tabs: after a drag ArrowRight goes on from the chosen option`)
  }
  check(await page.evaluate(() => document.querySelectorAll('[data-probe=tabs] [role=radio]').length === 4 && document.querySelectorAll('[data-probe=tabs] [role=radio][aria-checked=true]').length === 1), `${label}: tabs: four options, one of them chosen`)
  await shot(page, out, mode === 'glass' ? 'tabs' : `tabs-${mode}`, group)
}

// ---------------------------------------------------------------------------------------------
// GlassSelect

async function select({ page, check, until, out, label }, mode) {
  const trigger = '[data-probe=select] [data-slot=select-trigger]'
  const content = '[data-slot=select-content]'
  await centre(page, trigger)
  if (mode !== 'plain') check(await until(page, hostDrawn, trigger, LONG), `${label}: select: the trigger is glass, drawn`)

  await page.click(trigger)
  if (mode !== 'plain') check(await until(page, popupDrawn, content, LONG), `${label}: select: it opens as glass, with glass drawn on its popup`)
  else
    check(
      await until(page, (sel) => {
        const el = document.querySelector(sel)
        return !!el && el.hasAttribute('data-open') && el.hasAttribute('data-glass-off') && getComputedStyle(el.querySelector('[role=option]')).opacity === '1'
      }, content, LONG),
      `${label}: select: it opens as a plain frosted list`,
    )
  const options = await page.evaluate(() => [...document.querySelectorAll('[data-slot=select-content] [role=option]')].map((o) => o.textContent.trim()))
  check(options.join('|') === '★ Admin|Editor|Viewer|Guest (disabled)', `${label}: select: the list holds the options`, options.join('|'))
  await until(page, () => [...document.querySelectorAll('[data-slot=select-content] [role=option]')].every((o) => parseFloat(getComputedStyle(o).opacity) > 0.98), null, LONG)
  await shot(page, out, mode === 'glass' ? 'select' : `select-${mode}`, trigger)

  await page.keyboard.press('Escape')
  const closed = (sel) => {
    const el = document.querySelector(sel)
    return !el || !el.hasAttribute('data-open') || getComputedStyle(el).display === 'none'
  }
  check((await until(page, closed, content, LONG)) && (await page.evaluate(() => document.querySelector('[data-probe=select-value]').textContent === 'none')), `${label}: select: Escape closes it and chooses nothing`)

  await page.click(trigger)
  await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-open'), content, LONG)
  await page.click(`${content} [role=option]:has-text("Editor")`)
  const picked = await until(page, () => document.querySelector('[data-probe=select-value]').textContent === 'editor' && document.querySelector('[data-probe=select] [data-slot=select-value]')?.textContent.trim() === 'Editor', null, LONG)
  check(picked, `${label}: select: choosing an option sets the bound value, and the trigger shows its label`)
  check(await until(page, closed, content, LONG), `${label}: select: choosing an option closes the list`)

  await page.focus(trigger)
  await page.keyboard.press('ArrowDown')
  check(await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-open'), content, LONG), `${label}: select: ArrowDown on the trigger opens it`)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  check(await until(page, () => document.querySelector('[data-probe=select-value]').textContent === 'viewer', null, LONG) && (await until(page, closed, content, LONG)), `${label}: select: the keyboard chooses too`)

  await page.focus(trigger)
  await page.keyboard.press('ArrowDown')
  await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-open'), content, LONG)
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Enter')
  check(await until(page, () => document.querySelector('[data-probe=select-value]').textContent === 'admin', null, LONG), `${label}: select: the keyboard reaches an option whose label is a snippet`, await page.textContent('[data-probe=select-value]'))
}

// ---------------------------------------------------------------------------------------------
// GlassInput and GlassInputError

async function input({ page, check, until, out, label }, mode) {
  const field = '[data-probe=input]'
  const drop = `[data-glass-host]:has(${field}) [data-glass-drop]`
  await centre(page, field)
  if (mode !== 'plain') check(await until(page, hostDrawn, field, LONG), `${label}: input: the field is glass, drawn`)
  check(await page.evaluate(() => document.querySelector('[data-probe=input-start]').closest('[data-glass-host]').textContent.includes('https://') && document.querySelector('[data-probe=input-start]').closest('[data-glass-host]').textContent.includes('.com')), `${label}: input: start and end text sit in the field`)

  const droplet = (sel) => document.querySelector(sel)?.getAttribute('aria-hidden') !== 'true'
  check(await page.evaluate((sel) => document.querySelector(sel).getAttribute('aria-hidden') === 'true', drop), `${label}: input: an empty field has no clear button in reach`)
  await page.click(field)
  await page.keyboard.type('Ada')
  check(await until(page, () => document.querySelector('[data-probe=input-value]').textContent === 'Ada', null, LONG), `${label}: input: typing reaches the bound value`)
  check(await until(page, droplet, drop, LONG), `${label}: input: a filled field offers its clear button`)
  await shot(page, out, mode === 'glass' ? 'input' : `input-${mode}`, field)

  await page.click(drop)
  const cleared = await until(page, () => document.querySelector('[data-probe=input-value]').textContent === '' && document.activeElement === document.querySelector('[data-probe=input]'), null, LONG)
  check(cleared, `${label}: input: the clear button empties the field and gives focus back to it`)
  check(await page.evaluate((sel) => document.querySelector(sel).getAttribute('aria-hidden') === 'true', drop), `${label}: input: and goes away again`)

  // The error pill: the browser's own validation says what is wrong, the field shakes, a pill says it.
  const submit = '[data-probe=input-submit]'
  const inField = '[data-probe=input-field]'
  await centre(page, submit)
  await page.click(submit)
  check(await until(page, () => document.querySelector('[data-probe=input-pill]').textContent === 'shown' && [...document.querySelectorAll('[data-probe=input-form] span.rounded-full')].some((p) => p.textContent.includes('Enter your email.')), null, LONG), `${label}: input: submitting an empty required field shows its error pill`)
  check(await page.evaluate((sel) => document.querySelector(sel).getAttribute('aria-invalid') === 'true', inField) && (await page.evaluate(() => document.querySelector('[data-probe=input-submitted]').textContent === 'nothing yet')), `${label}: input: the field is invalid and the form did not submit`)
  await shot(page, out, mode === 'glass' ? 'input-error' : `input-error-${mode}`, submit)
  check(await until(page, () => document.querySelector('[data-probe=input-pill]').textContent === 'hidden' && ![...document.querySelectorAll('[data-probe=input-form] span.rounded-full')].some((p) => p.textContent.includes('Enter your email.')), null, LONG), `${label}: input: the pill leaves by itself`)

  await page.fill(inField, 'not-an-email')
  await page.click(submit)
  check(await until(page, () => [...document.querySelectorAll('[data-probe=input-form] span.rounded-full')].some((p) => p.textContent.includes('That is not an email address.')), null, LONG), `${label}: input: a typed value that is no email shows the other pill`)
  await page.fill(inField, 'ada@example.com')
  await page.click(submit)
  check(await until(page, () => document.querySelector('[data-probe=input-submitted]').textContent === 'submitted', null, LONG), `${label}: input: a valid value submits`)
}

// ---------------------------------------------------------------------------------------------
// GlassSearch

async function search({ page, check, until, out, label }, mode) {
  const host = '[data-probe=search] [data-glass-host]'
  const box = `${host} input`
  const rowsOf = () => [...document.querySelectorAll('[data-probe=search] [role=option]')].map((o) => o.textContent.trim().replace(/\s+/g, ' '))
  await centre(page, host)
  if (mode !== 'plain') check(await until(page, hostDrawn, box, LONG), `${label}: search: the field is glass, drawn`)

  await page.click(box)
  check(await until(page, (sel) => [...document.querySelectorAll(sel)].length === 4 && [...document.querySelectorAll(sel)].every((d) => d.getAttribute('aria-hidden') !== 'true'), `${host} [data-glass-drop]`, LONG), `${label}: search: focus buds a droplet off the field for each layer`)

  await page.keyboard.type('no')
  const listed = await until(page, (sel) => {
    const rows = [...document.querySelectorAll('[data-probe=search] [role=option]')].map((o) => o.textContent.trim())
    const has = (name) => rows.some((r) => r.startsWith(name))
    return document.querySelector(sel).getAttribute('aria-expanded') === 'true' && has('Notes') && has('Nora Vance') && has('Noel Park') && !has('Calendar') && !has('Mail') && !has('Sam Okafor')
  }, box, LONG)
  check(listed, `${label}: search: typing opens a list of what matches, and only what matches`, (await page.evaluate(rowsOf)).join(' | '))
  check(await until(page, (sel) => document.querySelector(sel).getBoundingClientRect().height > 100, host, LONG), `${label}: search: the field grows to hold the list`)
  await settles(page, host)
  await shot(page, out, mode === 'glass' ? 'search' : `search-${mode}`, host)

  await page.keyboard.type('ra')
  const narrowed = await until(page, () => {
    const rows = [...document.querySelectorAll('[data-probe=search] [role=option]')].map((o) => o.textContent.trim())
    return rows.some((r) => r.startsWith('Nora Vance')) && !rows.some((r) => r.startsWith('Noel Park')) && !rows.some((r) => r.startsWith('Notes'))
  }, null, LONG)
  check(narrowed, `${label}: search: more typing narrows the list`, (await page.evaluate(rowsOf)).join(' | '))

  await page.keyboard.press('Enter')
  check(await until(page, () => document.querySelector('[data-probe=search-opened]').textContent === 'people/nora', null, LONG), `${label}: search: Enter runs the highlighted result`)

  await page.keyboard.press('Escape')
  check(await until(page, (sel) => document.querySelector(sel).getAttribute('aria-expanded') === 'false', box, LONG), `${label}: search: Escape closes the list`)

  // A droplet chooses a layer: only it answers, until its chip is pressed.
  await page.fill(box, '')
  await page.click(box)
  check(await until(page, (sel) => document.querySelector(sel)?.getAttribute('aria-hidden') !== 'true', `${host} [data-glass-drop][aria-label=People]`, LONG), `${label}: search: the People droplet is out again`)
  if (mode !== 'plain') await until(page, (sel) => parseFloat(getComputedStyle(document.querySelector(sel)).getPropertyValue('--glass-drop-out') || '1') > 0.99, `${host} [data-glass-drop][aria-label=People]`, LONG)
  await page.click(`${host} [data-glass-drop][aria-label=People]`)
  check(await until(page, (sel) => !!document.querySelector(sel), `${host} button[aria-pressed=true][aria-label=People]`, LONG), `${label}: search: pressing a droplet chooses its layer`)
  await page.keyboard.type('no')
  const only = await until(page, () => {
    const rows = [...document.querySelectorAll('[data-probe=search] [role=option]')].map((o) => o.textContent.trim())
    return rows.some((r) => r.startsWith('Nora Vance')) && rows.some((r) => r.startsWith('Noel Park')) && !rows.some((r) => r.startsWith('Notes'))
  }, null, LONG)
  check(only, `${label}: search: a chosen layer answers alone`, (await page.evaluate(rowsOf)).join(' | '))
  await page.click(`${host} button[aria-pressed=true][aria-label=People]`)
  check(await until(page, (sel) => !document.querySelector(sel), `${host} button[aria-pressed=true][aria-label=People]`, LONG), `${label}: search: pressing its chip lets the layer go`)
  await page.keyboard.press('Escape')
}

// ---------------------------------------------------------------------------------------------
// GlassDateReel

/** The entry each reel of a picker holds in the band, by reel name. */
const held = (sel) => {
  const out = {}
  for (const reel of document.querySelectorAll(`${sel} [data-reel]`)) {
    const centre = [...reel.querySelectorAll('[data-reel-window] [data-reel-item]')].find((n) => n.style.transform.startsWith('translate3d(0px, 0px, 0px)'))
    out[reel.dataset.reel] = centre?.textContent ?? null
  }
  return out
}

async function dateReel({ page, check, until, out, label }, mode) {
  const full = '[data-probe=datereel]'
  const day = '[data-probe=datereel-date]'
  const clock = '[data-probe=datereel-time]'
  const heldIs = (sel, want) => until(page, ([sel, want, heldSrc]) => {
    const now = new Function('sel', `return (${heldSrc})(sel)`)(sel)
    return Object.entries(want).every(([k, v]) => now[k] === v)
  }, [sel, want, held.toString()], LONG)
  const today = await until(page, () => {
    const d = new Date()
    const want = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return document.querySelector('[data-probe=datereel-now] input[type=hidden]')?.value === want
  }, null, LONG)
  check(today, `${label}: date reel: left without a value, it starts at the browser's today`, await page.evaluate(() => document.querySelector('[data-probe=datereel-now] input[type=hidden]')?.value))
  await centre(page, full)

  check(await page.evaluate((sel) => document.querySelector(`${sel} [role=group]`)?.getAttribute('aria-label') === 'Send at' && document.querySelectorAll(`${sel} input[role=spinbutton]`).length === 6, full), `${label}: date reel: a group of six spinbuttons, UI SDK's, under the reels`)
  check(await heldIs(full, { month: 'Dec', day: '10', year: '2026', hour: '9', minute: '00', dayPeriod: 'AM' }), `${label}: date reel: the reels have turned in and hold the value`)
  await shot(page, out, mode === 'glass' ? 'datereel' : `datereel-${mode}`, full)

  await page.focus(`${full} [data-reel=minute] input`)
  await page.keyboard.press('ArrowUp')
  check(await until(page, () => document.querySelector('[data-probe=datereel-value]').textContent === '2026-12-10T09:01', null, LONG), `${label}: date reel: ArrowUp on a reel's input steps the value`)
  check(await heldIs(full, { minute: '01' }), `${label}: date reel: and the reel turns to the new entry`)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  check(await until(page, () => document.querySelector('[data-probe=datereel-value]').textContent === '2026-12-10T21:01', null, LONG) && (await heldIs(full, { dayPeriod: 'PM' })), `${label}: date reel: ArrowRight goes on to the next reel, which steps on its own`)

  await page.focus(`${clock} [data-reel=minute] input`)
  await page.keyboard.press('ArrowUp')
  check(await until(page, () => document.querySelector('[data-probe=datereel-time-value]').textContent === '09:05', null, LONG) && (await heldIs(clock, { hour: '09', minute: '05' })), `${label}: date reel: with a minute step of 5 the keys go from entry to entry`)

  // A tap below the band turns the entry that was tapped in; the wheel turns the reel too.
  const dayBox = await page.locator(`${day} [data-reel=day]`).boundingBox()
  const x = dayBox.x + dayBox.width / 2
  const y = dayBox.y + dayBox.height / 2
  await page.mouse.move(x, y + 41)
  await page.mouse.down()
  await page.mouse.up()
  check(await until(page, () => document.querySelector('[data-probe=datereel-date-value]').textContent === '2026-12-11', null, LONG), `${label}: date reel: a tap below the band turns the next entry in`)
  check(await heldIs(day, { day: '11' }), `${label}: date reel: and the reel holds it`)
  // Under reduced motion upstream's loop puts a reel back where it was on every frame, so the wheel (the one turn that has
  // no entry to go to but its own) does nothing: not asserted there.
  let wanted = '2026-12-11'
  if (mode !== 'reduced') {
    await page.mouse.move(x, y)
    await page.mouse.wheel(0, 120)
    wanted = '2026-12-13'
    check(await until(page, (want) => document.querySelector('[data-probe=datereel-date-value]').textContent === want, wanted, LONG), `${label}: date reel: the wheel turns a reel, to the entry it stops on`)
  }

  await page.focus(`${day} [data-reel=year] input`)
  await page.keyboard.press('End')
  check(await until(page, (want) => document.querySelector('[data-probe=datereel-date-value]').textContent === want, `2027${wanted.slice(4)}`, LONG), `${label}: date reel: the year reel ends at the picker's max`)
  await page.keyboard.press('Home')
  check(await until(page, (want) => document.querySelector('[data-probe=datereel-date-value]').textContent === want, wanted, LONG), `${label}: date reel: and begins at its min`)
}

// ---------------------------------------------------------------------------------------------

async function run(context, mode) {
  await tabs(context, mode)
  await select(context, mode)
  await input(context, mode)
  await search(context, mode)
  await dateReel(context, mode)
}

export const withGlass = (context) => run(context, 'glass')
export const withoutGlass = (context) => run(context, 'plain')
export const reducedMotion = (context) => run(context, 'reduced')
