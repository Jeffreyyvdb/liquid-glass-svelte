// The carousel group's scenarios (see scripts/probe.mjs): GlassCarousel as a row with glass on its
// ends, with the kit's own controls, and standing up, on the demo's `src/routes/demos/60-carousel.svelte`.
// Each runs in the same three conditions: with WebGL2, without it, and with reduced motion.
// What is asserted is what the page says (attributes, a face's written size, text), never a frame time.
import { join } from 'node:path'

// Software WebGL on a busy machine takes seconds over controls that arrive: wait for what the page says, long.
const LONG = 120_000
const shot = (out, label, name) => join(out, `${name}${label === 'webgl2' ? '' : label === 'reduced motion' ? '-reduced' : '-fallback'}.png`)
const probe = (name) => `[data-probe=${name}]`

/** Which slide is the current one, from 1: the one UI SDK marks, whose face is written whole. */
const current = (sel) => [...document.querySelectorAll(`${sel} [data-glass-carousel-item]`)].findIndex((item) => item.hasAttribute('data-active')) + 1
/** Which dot is the current one, from 1. */
const dot = (sel) => [...document.querySelectorAll(`${sel} [data-glass-carousel-dot]`)].findIndex((el) => el.hasAttribute('data-selected') && el.getAttribute('aria-selected') === 'true') + 1
/** The slides have come to rest on `slide`: it is marked, its dot is, and its face is written whole while its neighbours are small and dim. */
const rests = ([sel, slide]) => {
  const items = [...document.querySelectorAll(`${sel} [data-glass-carousel-item]`)]
  const dots = [...document.querySelectorAll(`${sel} [data-glass-carousel-dot]`)]
  const look = (item) => {
    const face = item?.firstElementChild
    return face ? [parseFloat(face.style.scale), parseFloat(face.style.opacity)] : [NaN, NaN]
  }
  const [scale, opacity] = look(items[slide - 1])
  const beside = items[slide] ?? items[slide - 2]
  const [small, dim] = look(beside)
  return (
    items[slide - 1]?.hasAttribute('data-active') &&
    (!dots.length || dots[slide - 1]?.hasAttribute('data-selected')) &&
    scale > 0.995 &&
    opacity > 0.99 &&
    Math.abs(small - 0.9) < 0.01 &&
    Math.abs(dim - 0.5) < 0.02
  )
}
/** The controls of a carousel have arrived: none is still unseen, no stand-in is left, and every button shows. */
const arrived = (sel) => {
  const root = document.querySelector(sel)
  if (!root || root.querySelector('[data-glass-carousel-arriving], [data-glass-carousel-buds], [data-glass-drop], [data-glass-carousel-twin]')) return false
  return [...root.querySelectorAll('[data-glass-carousel-controls], [data-glass-carousel-controls] button')].every((el) => getComputedStyle(el).opacity !== '0')
}
/** True once the glass on the element is on and has something painted: ready, its canvas first, and a pixel in it. */
const drawn = (sel) => {
  const el = document.querySelector(sel)
  const canvas = el?.querySelector(':scope > canvas')
  if (!el || !el.hasAttribute('data-glass-ready') || el.firstElementChild !== canvas || !canvas?.width || !canvas.height) return false
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
  return false
}
/** True while the element keeps its CSS look: no glass on it, a background that is not clear and the page behind it frosted. */
const plain = (sel) => {
  const el = document.querySelector(sel)
  if (!el) return false
  const style = getComputedStyle(el)
  const alpha = Number(/\/ ([\d.]+)\)$/.exec(style.backgroundColor)?.[1] ?? 1)
  return !el.hasAttribute('data-glass-ready') && alpha > 0 && style.backdropFilter.includes('blur')
}
/** The glass on the window's two ends has drawn: the frame says so, and both its canvases have a size and stand in the frame. */
const bent = (sel) => {
  const frame = document.querySelector(`${sel} [data-glass-carousel-frame]`)
  const ends = [...(frame?.querySelectorAll(':scope > canvas[data-glass-carousel-glass]') ?? [])]
  return !!frame?.hasAttribute('data-glass-carousel-bent') && ends.length === 2 && ends.every((canvas) => canvas.width > 0 && canvas.height > 0 && getComputedStyle(canvas).visibility === 'visible')
}

/**
 * Written down in the page, from before the controls of `sel` are seen: whether the pill's glass and
 * the steps' own (Twin) each held a stand-in as their droplet, and whether a droplet came all the way out.
 */
const watchBud = (sel) => {
  const root = document.querySelector(sel)
  const log = (window.__carouselBud = [])
  const once = (word) => log.includes(word) || log.push(word)
  const look = () => {
    for (const drop of root.querySelectorAll('[data-glass-drop]')) {
      const host = drop.parentElement
      const name = host.getAttribute('role') === 'tablist' ? 'pill' : 'steps'
      if (host.hasAttribute('data-glass-ready')) once(`${name} drawn with its droplet`)
      if (parseFloat(drop.style.getPropertyValue('--glass-drop-out')) > 0.95) once(`${name} droplet out`)
    }
    if (root.querySelector('[data-glass-carousel-arriving]')) requestAnimationFrame(look)
    else once('arrived')
  }
  look()
  root.scrollIntoView({ block: 'center' })
}

const show = (page, sel) => page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: 'center' }), sel)
const box = (page, sel) => page.evaluate((sel) => (({ x, y, width, height }) => ({ x, y, width, height }))(document.querySelector(sel).getBoundingClientRect()), sel)

async function carousel({ page, check, until, out: folder, label }, glass, buds = glass) {
  const say = (name) => `${label}: carousel: ${name}`
  const [basic, own, upright] = [probe('carousel-basic'), probe('carousel-plain'), probe('carousel-vertical')]
  const settles = (sel, slide) => until(page, rests, [sel, slide], LONG)

  // The bud, watched from before the controls are seen: in a short window the vertical carousel is below the fold when the page loads.
  const size = page.viewportSize()
  await page.setViewportSize({ width: size.width, height: 500 })
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-hydrated'), null, { timeout: LONG })
  await page.evaluate(watchBud, upright)
  const budded = await until(page, () => window.__carouselBud?.includes('arrived'), null, LONG)
  const bud = await page.evaluate(() => window.__carouselBud)
  const out = ['pill droplet out', 'steps droplet out']
  if (buds)
    check(budded && ['pill drawn with its droplet', 'steps drawn with its droplet', ...out].every((word) => bud.includes(word)), say('the play button buds off the pill and up off down, each as its glass\'s droplet'), bud.join(', '))
  else check(budded && !out.some((word) => bud.includes(word)), say('the controls fade in and nothing buds'), bud.join(', '))
  await page.setViewportSize(size)

  // The row with glass on its ends, play and the dots.
  await show(page, basic)
  check(await settles(basic, 2), say('it starts on its default slide, written whole, its neighbours small and dim'), `slide ${await page.evaluate(current, basic)}`)
  check(await until(page, arrived, basic, LONG), say('play and the dots arrive, and no stand-in is left'))
  const pill = `${basic} [role=tablist]`
  const play = `${basic} [data-glass-carousel-play]`
  if (glass) {
    check(await until(page, drawn, pill, LONG), say('the pill of dots is drawn in glass'))
    check(await until(page, drawn, play, LONG), say('the play button is drawn in glass'))
    check(await until(page, bent, basic, LONG), say('the glass on the two ends has drawn the slides'))
  } else {
    check(await page.evaluate(plain, pill), say('the pill of dots keeps its CSS look'))
    check(await page.evaluate(plain, play), say('the play button keeps its CSS look'))
    check(!(await page.evaluate(bent, basic)), say('the ends only blur and fade'))
  }
  check((await page.evaluate((sel) => document.querySelectorAll(`${sel} [data-glass-carousel-dot]`).length, basic)) === 7, say('there is a dot for every slide'))

  await page.focus(`${basic} [data-glass-carousel-frame] > :not(canvas):not([aria-hidden])`)
  await page.keyboard.press('ArrowRight')
  check(await settles(basic, 3), say('ArrowRight shows the next slide'), `slide ${await page.evaluate(current, basic)}`)
  await page.keyboard.press('End')
  check(await settles(basic, 7), say('End shows the last slide'), `slide ${await page.evaluate(current, basic)}`)
  await page.keyboard.press('Home')
  check(await settles(basic, 1), say('Home shows the first slide'), `slide ${await page.evaluate(current, basic)}`)
  await page.focus(`${basic} [data-glass-carousel-dot][data-selected]`)
  await page.keyboard.press('ArrowRight')
  check((await settles(basic, 2)) && (await page.evaluate(dot, basic)) === 2, say('an arrow key on the dots moves to the next dot and shows its slide'), `dot ${await page.evaluate(dot, basic)}`)
  await page.evaluate(() => document.activeElement?.blur())

  await page.click(play, { timeout: LONG })
  const label0 = await page.getAttribute(play, 'aria-label')
  check((await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-playing'), basic, LONG)) && label0 === 'Pause slide rotation', say('the play button starts it turning and is named for pausing'), label0 ?? '')
  // (The pointer over a carousel holds it.)
  await page.mouse.move(2, 2)
  check(await until(page, ([sel, from]) => {
    const now = [...document.querySelectorAll(`${sel} [data-glass-carousel-item]`)].findIndex((item) => item.hasAttribute('data-active')) + 1
    return now > 0 && now !== from
  }, [basic, 2], LONG), say('it turns to another slide by itself'), `slide ${await page.evaluate(current, basic)}`)
  await page.click(play, { timeout: LONG })
  check(await until(page, ([sel, play]) => !document.querySelector(sel)?.hasAttribute('data-playing') && document.querySelector(play)?.getAttribute('aria-label') === 'Start slide rotation', [basic, play], LONG), say('the same button stops it'))
  await page.mouse.move(2, 2)
  await page.screenshot({ path: shot(folder, label, 'carousel') })

  // The kit's own controls: the dots, previous and next, by the pointer.
  await show(page, own)
  const shown = () => page.evaluate((sel) => document.querySelector(sel)?.textContent.trim(), probe('carousel-page'))
  check(await until(page, arrived, own, LONG), say('the dots, previous and next arrive'))
  const [previous, next] = [`${own} [data-glass-carousel-step]:first-of-type`, `${own} [data-glass-carousel-step]:last-of-type`]
  if (glass) check((await until(page, drawn, previous, LONG)) && (await until(page, drawn, next, LONG)), say('previous and next are drawn in glass'))
  check(await page.evaluate((sel) => document.querySelector(sel)?.getAttribute('aria-disabled') === 'true', previous), say('previous does nothing on the first slide and says so'))
  await page.click(next, { timeout: LONG })
  check((await settles(own, 2)) && (await shown()) === '2', say('a press on next shows the next slide, and the bound page follows'), `page ${await shown()}`)
  await page.click(`${own} [data-glass-carousel-dot]:nth-of-type(4)`, { timeout: LONG })
  check((await settles(own, 4)) && (await shown()) === '4', say('a press on a dot shows its slide'), `page ${await shown()}`)
  await page.click(previous, { timeout: LONG })
  check((await settles(own, 3)) && (await shown()) === '3', say('a press on previous shows the slide before'), `page ${await shown()}`)

  // A tap on a neighbour brings it to the middle. (Where it shows beside the slide in the middle.)
  const [middle, beside] = [await box(page, `${own} [data-glass-carousel-item]:nth-child(3)`), await box(page, `${own} [data-glass-carousel-item]:nth-child(4)`)]
  await page.mouse.click(beside.x + Math.min(40, beside.width / 4), beside.y + beside.height / 2)
  check((await settles(own, 4)) && (await shown()) === '4', say('a tap on a neighbour brings it to the middle'), `page ${await shown()}`)

  // A drag: the row follows the pointer, and let go past half a slide it rests on the next one.
  const y = middle.y + middle.height / 2
  const from = middle.x + middle.width / 2
  await page.mouse.move(from, y)
  await page.mouse.down()
  for (let i = 1; i <= 8; i++) await page.mouse.move(from - (middle.width * 0.7 * i) / 8, y)
  const held = await page.evaluate((sel) => document.querySelector(`${sel} [data-glass-carousel-frame] [data-dragging]`) !== null, own)
  await page.mouse.up()
  check(held && (await settles(own, 5)) && (await shown()) === '5', say('a drag moves the row, and let go it rests on the next slide'), `dragging ${held}, page ${await shown()}`)
  check(await page.evaluate((sel) => document.querySelector(sel)?.getAttribute('aria-disabled') === 'true', next), say('next does nothing on the last slide and says so'))
  await page.mouse.move(2, 2)

  // Standing up.
  await show(page, upright)
  check(await settles(upright, 2), say('vertical: it starts on its default slide'), `slide ${await page.evaluate(current, upright)}`)
  check(await until(page, arrived, upright, LONG), say('vertical: both columns of controls arrive'))
  check(await page.evaluate((sel) => document.querySelector(`${sel} [role=tablist]`)?.getAttribute('aria-orientation') === 'vertical' && document.querySelector(sel)?.getAttribute('data-orientation') === 'vertical', upright), say('vertical: the carousel and its dots say they stand up'))
  if (glass) {
    check(await until(page, drawn, `${upright} [role=tablist]`, LONG), say('vertical: the pill of dots is drawn in glass'))
    check(await until(page, bent, upright, LONG), say('vertical: the glass on the top and the bottom has drawn the slides'))
  }
  await page.focus(`${upright} [data-glass-carousel-frame] > :not(canvas):not([aria-hidden])`)
  await page.keyboard.press('ArrowDown')
  check(await settles(upright, 3), say('vertical: ArrowDown shows the next slide'), `slide ${await page.evaluate(current, upright)}`)
  await page.click(`${upright} [data-glass-carousel-step]:first-of-type`, { timeout: LONG })
  check(await settles(upright, 2), say('vertical: a press on up shows the slide before'), `slide ${await page.evaluate(current, upright)}`)
  await page.mouse.move(2, 2)
  await page.screenshot({ path: shot(folder, label, 'carousel-vertical') })
  await page.evaluate(() => (document.activeElement?.blur(), window.scrollTo(0, 0)))
}

export const withGlass = (context) => carousel(context, true)
export const withoutGlass = (context) => carousel(context, false)
// Glass is drawn, the motion is not: the controls fade in, and the row goes to a slide without a spring.
export const reducedMotion = (context) => carousel(context, true, false)
