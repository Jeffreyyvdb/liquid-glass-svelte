import type { Attachment } from 'svelte/attachments'
import { ensureGlassStyles, injectGlassCss } from './glass-layer.svelte'
import { GLASS_POPUP_CANVAS_STYLE, GLASS_POPUP_CSS, type GlassPopup } from './glass-popup.svelte'

/**
 * GlassPopupAnchor for an element you render yourself: `{@attach glassPopupAnchor(popup)}` puts the
 * anchor's canvas in as the element's first child, as the component does, and takes it out again
 * when the element goes. The element is then the control the popup grows out of.
 */
export function glassPopupAnchor(popup: GlassPopup): Attachment<HTMLElement> {
  return (el) => {
    ensureGlassStyles()
    injectGlassCss('liquid-glass-popup', GLASS_POPUP_CSS)
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText = GLASS_POPUP_CANVAS_STYLE
    el.prepend(canvas)
    const release = popup.setTrigger(canvas)
    return () => {
      release()
      canvas.remove()
    }
  }
}
