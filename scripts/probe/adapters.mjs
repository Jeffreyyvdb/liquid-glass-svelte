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
