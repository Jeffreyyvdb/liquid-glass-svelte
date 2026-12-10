// The surfaces group: GlassCard, GlassMenu (with a submenu), GlassPopover, GlassDialog and the alert
// dialog, on the demo's `src/routes/demos/40-surfaces.svelte`. Run by scripts/probe.mjs on the page
// the core scenarios used. Assertions read what the page says (attributes, focus, what is mounted),
// never frame times: WebGL in software draws a few frames a second.

import { join } from 'node:path'

const SECTION = '[data-probe=surfaces]'
const LONG = 30_000

/** Shown in the page as `data-probe` names: the demo's own. */
const probe = (name) => `[data-probe=${name}]`

/** Its popup is open, drawn in glass (a canvas with pixels on it, first in the popup) and not switched off. */
const popupDrawn = (sel) => {
  const el = document.querySelector(sel)
  if (!el || !el.hasAttribute('data-open') || el.hasAttribute('data-glass-off')) return false
  const canvas = el.querySelector(':scope > canvas')
  if (!canvas || !canvas.width) return false
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
  return false
}

/** A glass host (a card, a pane) is ready and its own canvas has pixels on it. */
const hostDrawn = (sel) => {
  const el = document.querySelector(sel)
  if (!el || !el.hasAttribute('data-glass-ready') || el.firstElementChild?.tagName !== 'CANVAS') return false
  const canvas = el.firstElementChild
  if (!canvas.width) return false
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true
  return false
}

/** Focus is inside the element. */
const focusIn = (sel) => document.querySelector(sel)?.contains(document.activeElement) ?? false
/** Focus is on the element itself. */
const focusOn = (sel) => document.activeElement === document.querySelector(sel)
const gone = (sel) => !document.querySelector(sel)

/** Written down in the page: the order of a close, as the core scenarios read it. */
const watchClose = (page, sel) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel)
    const hold = el.querySelector('[data-glass-hold]')
    const log = (window.__surfaceClose = [])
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
  }, sel)

/** Written down in the page: a pane is in its starting style on its first frame, in its ending style while it animates out, and is mounted until then. */
const watchPane = (page, sel) =>
  page.evaluate((sel) => {
    const log = (window.__surfacePane = [])
    const once = (word) => log.includes(word) || log.push(word)
    const look = () => {
      const el = document.querySelector(sel)
      if (!el) return
      if (el.hasAttribute('data-starting-style')) once('starting')
      if (el.hasAttribute('data-ending-style')) once(el.isConnected ? 'ending' : 'ending too late')
    }
    const watch = new MutationObserver(() => {
      look()
      if (!document.querySelector(sel) && log.includes('starting')) {
        once('removed')
        watch.disconnect()
      }
    })
    watch.observe(document.body, { attributes: true, subtree: true, childList: true })
  }, sel)

/** The page, or with `around` the strip of it that holds the section's surfaces. */
async function shot(page, out, name, around = false) {
  const clip = around ? await page.evaluate((sel) => ({ x: 0, y: Math.max(0, document.querySelector(sel).getBoundingClientRect().top - 24), width: innerWidth }), SECTION) : null
  await page.screenshot({ path: join(out, `surfaces-${name}.png`), ...(clip ? { clip: { ...clip, height: Math.min(1100, 1500 - clip.y) } } : null) })
}

async function toSection(page) {
  await page.evaluate((sel) => document.querySelector(sel).scrollIntoView({ block: 'start' }), SECTION)
  await page.waitForTimeout(300)
}

/** Opens a popup by its trigger and waits for its glass; a menu's or a popover's list has come in once it is opaque. */
async function openPopup(page, until, trigger, content) {
  await page.click(probe(trigger))
  const drawn = await until(page, popupDrawn, probe(content), LONG)
  const listed = await until(page, (sel) => parseFloat(getComputedStyle(document.querySelector(`${sel} [data-glass-list]`)).opacity) > 0.98, probe(content), LONG)
  return drawn && listed
}

const closed = (page, until, content) => until(page, gone, probe(content), LONG)

export async function withGlass({ page, check, until, out, label }) {
  await toSection(page)

  // GlassCard
  check(await until(page, hostDrawn, probe('card'), LONG), `${label}: the card's glass is drawn on it, its canvas first`)
  check(await until(page, hostDrawn, probe('card-tinted'), LONG), `${label}: a tinted card draws glass too`)
  const card = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=card]')
    const style = getComputedStyle(el)
    return { corners: style.borderTopLeftRadius, text: el.textContent.includes('Frosted glass'), shadow: !!el.querySelector(':scope > span[aria-hidden]') }
  })
  check(card.corners === '28px' && card.text && card.shadow, `${label}: the card keeps its 28px corners, its content and its shadow layer`, JSON.stringify(card))
  const box = await page.locator(probe('card')).boundingBox()
  await page.screenshot({ path: join(out, 'surfaces-card.png'), clip: { x: Math.max(0, box.x - 40), y: Math.max(0, box.y - 40), width: box.width + 80, height: box.height + 80 } })

  // GlassMenu
  check(await openPopup(page, until, 'menu-trigger', 'menu-content'), `${label}: the menu opens as glass, its list in`)
  check(await until(page, focusIn, probe('menu-content')), `${label}: focus moves into the menu`)
  const rows = await page.evaluate(() => [...document.querySelectorAll('[data-probe=menu-content] [role^=menuitem]')].map((el) => `${el.getAttribute('role')}:${el.textContent.trim()}`).join(', '))
  check(rows.includes('menuitem:Save to library') && rows.includes('menuitemcheckbox:Pinned') && rows.includes('menuitemradio:Name') && rows.includes('menuitem:Move to'), `${label}: the menu has actions, a checkbox, radios and a submenu row`, rows)
  await shot(page, out, 'menu', true)

  await page.click(probe('menu-content') + ' [role=menuitemcheckbox]')
  check(await until(page, () => document.querySelector('[data-probe=menu-pinned]').textContent === 'false'), `${label}: a checkbox item toggles what bind:checked holds`)
  await page.click(probe('menu-content') + ' [role=menuitemradio]:has-text("Date")')
  check(await until(page, () => document.querySelector('[data-probe=menu-order]').textContent === 'date'), `${label}: a radio item sets what bind:value holds`)
  check(await page.evaluate(() => !!document.querySelector('[data-probe=menu-content][data-open]')), `${label}: the menu stays open after a checkbox and a radio`)

  await page.hover(probe('menu-sub-trigger'))
  check(await until(page, hostDrawn, probe('menu-sub-content'), LONG), `${label}: the submenu opens beside its row as a glass card`)
  const sub = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=menu-sub-content]')
    return { side: el.getAttribute('data-side'), nested: el.hasAttribute('data-nested'), items: el.querySelectorAll('[role=menuitem]').length, popupSurface: !!el.querySelector('[data-glass-hold]') }
  })
  check(sub.nested && sub.items === 2 && !sub.popupSurface, `${label}: the submenu is a card of its own, not a second popup surface`, JSON.stringify(sub))
  await shot(page, out, 'menu-submenu', true)
  await page.click(probe('menu-sub-content') + ' [role=menuitem]:has-text("Archive")')
  check(await until(page, () => document.querySelector('[data-probe=menu-chosen]').textContent === 'Archive' && !document.querySelector('[data-probe=menu-content]'), null, LONG), `${label}: choosing in the submenu runs onSelect and closes the whole menu`)
  check(await until(page, focusOn, probe('menu-trigger')), `${label}: focus returns to the menu's trigger`)

  await page.click(probe('menu-trigger'))
  await until(page, popupDrawn, probe('menu-content'), LONG)
  await until(page, (sel) => parseFloat(getComputedStyle(document.querySelector(`${sel} [data-glass-list]`)).opacity) > 0.98, probe('menu-content'), LONG)
  await watchClose(page, probe('menu-content'))
  await page.keyboard.press('Escape')
  check(await closed(page, until, 'menu-content'), `${label}: Escape closes the menu`)
  const order = (await page.evaluate(() => window.__surfaceClose)).join(', ')
  check(order === 'ending, held, released, left', `${label}: the menu stays mounted until its glass is back in the button, then leaves`, order)
  check(await until(page, focusOn, probe('menu-trigger')), `${label}: focus is on the menu's trigger after Escape`)
  check(await until(page, (sel) => document.querySelector(sel).hasAttribute('data-glass-ready') && !document.querySelector(sel).hasAttribute('data-glass-morphing'), probe('menu-trigger'), LONG), `${label}: the menu's button is glass again after it closes`)

  await openPopup(page, until, 'menu-trigger', 'menu-content')
  await page.mouse.click(5, 5)
  check(await closed(page, until, 'menu-content'), `${label}: a click outside closes the menu`)

  // GlassPopover
  check(await openPopup(page, until, 'popover-trigger', 'popover-content'), `${label}: the popover opens as glass, its content in`)
  check(await until(page, focusIn, probe('popover-content')), `${label}: focus moves into the popover`)
  const pop = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=popover-content]')
    return { role: el.getAttribute('role'), name: document.getElementById(el.getAttribute('aria-labelledby'))?.textContent, description: !!el.getAttribute('aria-describedby') }
  })
  check(pop.role === 'dialog' && pop.name === 'Remind me' && pop.description, `${label}: the popover is named by its title and described by its description`, JSON.stringify(pop))
  await shot(page, out, 'popover', true)
  const anchor = await page.evaluate(() => ({
    kept: getComputedStyle(document.querySelector('[data-probe=popover-content]')).getPropertyValue('--anchor-height'),
    trigger: `${document.querySelector('[data-probe=popover-trigger]').getBoundingClientRect().height}px`,
  }))
  check(anchor.kept === anchor.trigger, `${label}: the popover keeps its button's height in --anchor-height, which lays it over the button`, JSON.stringify(anchor))
  await watchClose(page, probe('popover-content'))
  await page.keyboard.press('Escape')
  check(await closed(page, until, 'popover-content'), `${label}: Escape closes the popover`)
  const popOrder = (await page.evaluate(() => window.__surfaceClose)).join(', ')
  check(popOrder === 'ending, held, released, left', `${label}: the popover stays mounted until its glass is back in the button, then leaves`, popOrder)
  check(await until(page, focusOn, probe('popover-trigger')), `${label}: focus returns to the popover's trigger`)
  check(
    await until(page, () => {
      const el = document.querySelector('[data-probe=popover-trigger]')
      return el.hasAttribute('data-glass-ready') && el.querySelectorAll('[data-glass-char]').length === 'Remind me'.length && el.querySelector('.sr-only')?.textContent === 'Remind me'
    }, null, LONG),
    `${label}: the popover's label comes back letter by letter, read aloud as one`,
  )

  await openPopup(page, until, 'popover-trigger', 'popover-content')
  await page.mouse.click(5, 5)
  check(await closed(page, until, 'popover-content'), `${label}: a click outside closes the popover`)
  await openPopup(page, until, 'popover-trigger', 'popover-content')
  await page.click(probe('popover-hour'))
  check(await until(page, () => document.querySelector('[data-probe=popover-chosen]').textContent === 'in an hour' && !document.querySelector('[data-probe=popover-content]'), null, LONG), `${label}: a Close part runs its onclick and closes the popover`)

  // GlassDialog
  await page.click(probe('dialog-trigger'))
  check(await until(page, hostDrawn, probe('dialog-content'), LONG), `${label}: the dialog opens as a pane of glass`)
  const pane = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=dialog-content]')
    const box = el.getBoundingClientRect()
    const backdrop = document.querySelector('[data-slot=dialog-backdrop]')
    return {
      modal: el.getAttribute('aria-modal'),
      name: document.getElementById(el.getAttribute('aria-labelledby'))?.textContent,
      centred: Math.abs(box.left + box.width / 2 - innerWidth / 2) < 2 && Math.abs(box.top + box.height / 2 - innerHeight / 2) < 2,
      corners: getComputedStyle(el).borderTopLeftRadius,
      dim: backdrop && getComputedStyle(backdrop).backgroundColor,
    }
  })
  check(pane.modal === 'true' && pane.name === 'Rename Board' && pane.centred && pane.corners === '38px' && /0\.3\)$/.test(pane.dim ?? ''), `${label}: the pane is modal, named, centred, with 38px corners and the page dimmed at 30%`, JSON.stringify(pane))
  check(await until(page, focusIn, probe('dialog-content')), `${label}: focus moves into the dialog`)
  await shot(page, out, 'dialog')
  const trapped = []
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press(i < 4 ? 'Tab' : 'Shift+Tab')
    trapped.push(await page.evaluate(focusIn, probe('dialog-content')))
  }
  check(trapped.every(Boolean), `${label}: focus stays inside the dialog through Tab and Shift+Tab`, trapped.join(','))
  await page.fill(probe('dialog-input'), 'Weekend away')
  await page.click(probe('dialog-save'))
  check(await until(page, () => document.querySelector('[data-probe=dialog-name]').textContent === 'Weekend away' && !document.querySelector('[data-probe=dialog-content]'), null, LONG), `${label}: Save runs its onclick and closes the dialog`)
  check(await until(page, focusOn, probe('dialog-trigger')), `${label}: focus returns to the dialog's trigger`)
  await watchPane(page, probe('dialog-content'))
  await page.click(probe('dialog-trigger'))
  await until(page, hostDrawn, probe('dialog-content'), LONG)
  await page.keyboard.press('Escape')
  check(await closed(page, until, 'dialog-content'), `${label}: Escape closes the dialog`)
  const life = (await page.evaluate(() => window.__surfacePane)).join(', ')
  check(life === 'starting, ending, removed', `${label}: the pane comes in from its starting style and stays mounted while it sinks out`, life)
  await page.click(probe('dialog-trigger'))
  await until(page, hostDrawn, probe('dialog-content'), LONG)
  await page.mouse.click(5, 5)
  check(await closed(page, until, 'dialog-content'), `${label}: a click on the dim outside closes the dialog`)
  await page.click(probe('dialog-trigger'))
  await until(page, hostDrawn, probe('dialog-content'), LONG)
  await page.keyboard.press('Meta+.')
  check(await closed(page, until, 'dialog-content'), `${label}: Command-Period cancels the dialog as Escape does`)

  // The alert dialog
  await page.click(probe('alert-trigger'))
  check(await until(page, hostDrawn, probe('alert-content'), LONG), `${label}: the alert dialog opens as a pane of glass`)
  const alert = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=alert-content]')
    return { role: el.getAttribute('role'), width: el.offsetWidth, focus: document.activeElement?.dataset.probe }
  })
  check(alert.role === 'alertdialog' && alert.width === 320, `${label}: the alert dialog is an alertdialog, 20rem wide`, JSON.stringify(alert))
  check(await until(page, () => document.activeElement?.dataset.probe === 'alert-cancel'), `${label}: focus starts on the first Close part, Cancel`, alert.focus)
  await shot(page, out, 'alert')
  await page.mouse.click(5, 5)
  await page.waitForTimeout(600)
  check(await page.evaluate(() => !!document.querySelector('[data-probe=alert-content][data-open]')), `${label}: a click outside does not close the alert dialog`)
  await page.click(probe('alert-delete'))
  check(await until(page, () => document.querySelector('[data-probe=alert-answer]').textContent === 'deleted' && !document.querySelector('[data-probe=alert-content]'), null, LONG), `${label}: the destructive button answers and closes the alert dialog`)
  check(await until(page, focusOn, probe('alert-trigger')), `${label}: focus returns to the alert dialog's trigger`)
  await page.click(probe('alert-trigger'))
  await until(page, hostDrawn, probe('alert-content'), LONG)
  await page.click(probe('alert-cancel'))
  check(await until(page, () => document.querySelector('[data-probe=alert-answer]').textContent === 'cancelled' && !document.querySelector('[data-probe=alert-content]'), null, LONG), `${label}: Cancel answers and closes the alert dialog`)
}

export async function withoutGlass({ page, check, until, out, label }) {
  await toSection(page)
  const look = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=card]')
    const style = getComputedStyle(el)
    return { ready: el.hasAttribute('data-glass-ready'), background: style.backgroundColor, blur: style.backdropFilter, border: style.borderTopWidth, canvas: el.firstElementChild?.tagName }
  })
  check(!look.ready && !/(, | \/ )0\)$|transparent/.test(look.background) && /blur/.test(look.blur) && look.border === '1px', `${label}: the card keeps its CSS look, frosted`, JSON.stringify(look))
  const box = await page.locator(probe('card')).boundingBox()
  await page.screenshot({ path: join(out, 'surfaces-card-fallback.png'), clip: { x: Math.max(0, box.x - 40), y: Math.max(0, box.y - 40), width: box.width + 80, height: box.height + 80 } })

  const shown = (sel) => {
    const el = document.querySelector(sel)
    const item = el?.querySelector('[role=menuitem]')
    return !!item && getComputedStyle(item).opacity === '1' && !/(, | \/ )0\)$|transparent/.test(getComputedStyle(el).backgroundColor)
  }

  await page.click(probe('menu-trigger'))
  check(await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-open') && document.querySelector(sel).hasAttribute('data-glass-off'), probe('menu-content')), `${label}: the menu opens, with its glass off`)
  check(await until(page, shown, probe('menu-content')), `${label}: the menu is a plain frosted list, its items shown`)
  await shot(page, out, 'menu-fallback', true)
  await page.keyboard.press('Escape')
  check(await closed(page, until, 'menu-content'), `${label}: Escape closes the menu`)
  check(await until(page, focusOn, probe('menu-trigger')), `${label}: focus returns to the menu's trigger`)

  await page.click(probe('popover-trigger'))
  check(await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-open') && document.querySelector(sel).hasAttribute('data-glass-off'), probe('popover-content')), `${label}: the popover opens, with its glass off`)
  check(await until(page, focusIn, probe('popover-content')), `${label}: focus moves into the popover`)
  await shot(page, out, 'popover-fallback', true)
  await page.mouse.click(5, 5)
  check(await closed(page, until, 'popover-content'), `${label}: a click outside closes the popover`)

  await page.click(probe('dialog-trigger'))
  check(await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-open'), probe('dialog-content')), `${label}: the dialog opens`)
  const pane = await page.evaluate(() => {
    const el = document.querySelector('[data-probe=dialog-content]')
    const style = getComputedStyle(el)
    return { ready: el.hasAttribute('data-glass-ready'), background: style.backgroundColor, blur: style.backdropFilter, corners: style.borderTopLeftRadius, canvas: el.firstElementChild?.tagName }
  })
  check(!pane.ready && !/(, | \/ )0\)$|transparent/.test(pane.background) && /blur/.test(pane.blur) && pane.corners === '38px', `${label}: the pane is a frosted panel in its CSS look`, JSON.stringify(pane))
  check(await until(page, focusIn, probe('dialog-content')), `${label}: focus moves into the dialog`)
  await shot(page, out, 'dialog-fallback')
  await page.keyboard.press('Escape')
  check(await closed(page, until, 'dialog-content'), `${label}: Escape closes the dialog`)

  await page.click(probe('alert-trigger'))
  check(await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-open'), probe('alert-content')), `${label}: the alert dialog opens`)
  await shot(page, out, 'alert-fallback')
  await page.click(probe('alert-delete'))
  check(await until(page, () => document.querySelector('[data-probe=alert-answer]').textContent === 'deleted' && !document.querySelector('[data-probe=alert-content]')), `${label}: the alert dialog's buttons work`)
}

export async function reducedMotion({ page, check, until, label }) {
  await toSection(page)
  for (const [name, trigger, content] of [
    ['menu', 'menu-trigger', 'menu-content'],
    ['popover', 'popover-trigger', 'popover-content'],
    ['dialog', 'dialog-trigger', 'dialog-content'],
    ['alert dialog', 'alert-trigger', 'alert-content'],
  ]) {
    await page.click(probe(trigger))
    check(await until(page, (sel) => document.querySelector(sel)?.hasAttribute('data-open') && document.querySelector(sel).contains(document.activeElement), probe(content), LONG), `${label}: the ${name} opens and takes focus`)
    await page.keyboard.press('Escape')
    check(await closed(page, until, content), `${label}: Escape closes the ${name}`)
    check(await until(page, focusOn, probe(trigger)), `${label}: focus returns to the ${name}'s trigger`)
  }
}
