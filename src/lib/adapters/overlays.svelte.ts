/**
 * Liquid Glass on overlays you already have: a dialog's or an alert's content is a pane of
 * GlassDialog's glass (`glassPane`), a bottom sheet one that follows its slide and drag
 * (`glassSheet`), and a toast list's toasts are glass toasts (`glassToastList`, Sonner's by
 * default). Each is an attachment on your own element, so a dialog library's open and close
 * animations stay on the element it waits on before it unmounts.
 *
 * The glass draws a little past the pane's edge, so a pane is never a scroll box itself: give it a
 * body that scrolls inside it. Everything that opens over the page, and the dim behind it, is left
 * out of the glass's picture of the page (`data-glass-skip`, `glassSkip`), as GlassDialog and
 * GlassToaster leave theirs.
 */
import type { Attachment } from 'svelte/attachments'
import { followGlass, glass, type GlassLayerProps } from '../core/glass-layer.svelte'
import { SURFACE_CARD } from '../core/glass-popup.svelte'
import { CARD_OPTICS } from '../components/GlassCard.svelte'
import { PANE, PANE_DARK } from '../components/glass-dialog/shared'
import { BLUR, OPTICS, TINT } from '../components/glass-toast/glass-toast.svelte'

/**
 * GlassDialog's pane: a GlassCard in the glass of every surface that opens over the page. Dark
 * glass keeps the card's faint black outline on its very edge (17%).
 */
export const GLASS_PANE: GlassLayerProps = {
  material: 'clear',
  tint: SURFACE_CARD.tint,
  blur: SURFACE_CARD.blur,
  swell: false,
  pull: false,
  optics: { ...CARD_OPTICS, ...PANE, dark: { tint: SURFACE_CARD.tint, outlineAlpha: 0.17, ...PANE_DARK } },
}

/**
 * A toast travels over a page that stays still (in as it arrives, back as a newer one comes, apart
 * as the stack opens, aside under a swipe), so its picture of the page has the room around it that
 * GlassToast gives its own.
 */
export const GLASS_TOAST: GlassLayerProps = {
  material: 'clear',
  tint: TINT,
  blur: BLUR,
  swell: false,
  pull: false,
  slack: { x: 96, y: 240, fixedWidth: true },
  optics: { ...OPTICS, dark: { tint: TINT, ...PANE_DARK } },
}

/** Leaves an element (a dim, a popup) out of every glass's picture of the page. */
export function glassSkip(): Attachment<HTMLElement> {
  return (el) => {
    el.setAttribute('data-glass-skip', '')
    return () => el.removeAttribute('data-glass-skip')
  }
}

/**
 * On a dialog's or an alert's content: the pane's glass. Command-Period cancels, as it does an
 * alert on Apple platforms: it is sent to the pane as Escape.
 */
export function glassPane(options: GlassLayerProps = GLASS_PANE): Attachment<HTMLElement> {
  return (el) => {
    const undo = glass(options)(el)
    el.setAttribute('data-glass-skip', '')
    const cancel = (event: KeyboardEvent) => {
      if (!event.metaKey || event.key !== '.') return
      event.preventDefault()
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }))
    }
    el.addEventListener('keydown', cancel)
    return () => {
      el.removeEventListener('keydown', cancel)
      el.removeAttribute('data-glass-skip')
      undo?.()
    }
  }
}

/**
 * On a bottom sheet's content. On a phone a sheet travels: it slides up, follows a finger that
 * drags it down, springs back or slides away. CSS moves it, which tells its glass nothing, so while
 * it moves the glass follows it (`followGlass`, which does nothing without WebGL2). `compact` says
 * whether it is a sheet now; as a centred dialog it only grows and fades about its middle, as a
 * pane does.
 */
export function glassSheet(compact: () => boolean, options: GlassLayerProps = GLASS_PANE): Attachment<HTMLElement> {
  return (el) => {
    const undo = glass(options)(el)
    el.setAttribute('data-glass-skip', '')
    const follow = () => followGlass(el)
    const drag = (event: PointerEvent) => event.buttons && follow()
    if (compact()) {
      el.addEventListener('animationstart', follow)
      el.addEventListener('transitionrun', follow)
      el.addEventListener('pointerdown', follow)
      el.addEventListener('pointermove', drag)
    }
    return () => {
      el.removeEventListener('animationstart', follow)
      el.removeEventListener('transitionrun', follow)
      el.removeEventListener('pointerdown', follow)
      el.removeEventListener('pointermove', drag)
      el.removeAttribute('data-glass-skip')
      undo?.()
    }
  }
}

/** Sonner's toasts that show: it keeps the rest of its queue mounted, unseen, and they need no glass. */
export const SONNER_TOAST = '[data-sonner-toast]:not([data-visible=false])'

/**
 * On a toast list (Sonner's `<ol>`: `<Toaster {@attach glassToastList()}>`, which Sonner spreads
 * onto it): every toast that shows, a child matching `toast`, is glass for as long as it does. A
 * toast list moves its toasts with CSS (the stack's transitions, a swipe), so while anything in
 * the list moves, the glass follows its host. The list is left out of the page's picture.
 * `visibility` names the attribute that changes when a toast is shown or hidden.
 */
export function glassToastList({
  toast = SONNER_TOAST,
  visibility = 'data-visible',
  options = GLASS_TOAST,
}: { toast?: string; visibility?: string; options?: GlassLayerProps } = {}): Attachment<HTMLElement> {
  return (list) => {
    list.setAttribute('data-glass-skip', '')
    const glassed = new Map<Element, () => void>()
    const follow = () => followGlass(list)
    const sync = () => {
      for (const [el, undo] of glassed) {
        if (el.parentElement === list && el.matches(toast)) continue
        undo()
        glassed.delete(el)
      }
      for (const el of list.querySelectorAll<HTMLElement>(`:scope > ${toast}`)) {
        if (glassed.has(el)) continue
        glassed.set(
          el,
          $effect.root(() => glass(options)(el)),
        )
      }
      follow()
    }
    const drag = (event: PointerEvent) => event.buttons && follow()
    const watch = new MutationObserver(sync)
    watch.observe(list, { childList: true, subtree: true, attributeFilter: [visibility] })
    sync()
    list.addEventListener('transitionrun', follow)
    list.addEventListener('pointerdown', follow)
    list.addEventListener('pointermove', drag)
    return () => {
      watch.disconnect()
      list.removeEventListener('transitionrun', follow)
      list.removeEventListener('pointerdown', follow)
      list.removeEventListener('pointermove', drag)
      for (const undo of glassed.values()) undo()
      list.removeAttribute('data-glass-skip')
    }
  }
}
