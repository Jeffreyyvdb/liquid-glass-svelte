/**
 * Liquid Glass on a text field you already have: an input group, a search field, or a wrapper
 * round a bare input or textarea. It is a clear glass body, drawn as GlassInput and GlassSearch draw
 * theirs (one material side by side), and keeps what a field needs: the caret and anything beside
 * it on top, and a focus ring and an invalid state that show over any backdrop.
 *
 * Glass costs a canvas and a few observers per host, and a settings page has dozens of fields, so a
 * field holds glass only while it is within `near` of the viewport, and its own look elsewhere,
 * which is what it shows before its first glass frame anyway.
 *
 * The glass drops the host's border and box-shadow once it has drawn (`[data-glass-ready]`), and
 * with them a focus ring drawn as a box-shadow. So the ring is drawn on a pseudo-element, from
 * `--glass-field-ring` (else `--ring`) and, while a child is `aria-invalid`, `--glass-field-invalid`
 * (else `--destructive`).
 */
import type { Attachment } from 'svelte/attachments'
import { glass, injectGlassCss, type GlassLayerProps } from '../core/glass-layer.svelte'
import { FIELD_OPTICS } from '../components/field-optics'

/** A field is a surface a press lights where it lands, never pulled or swollen: it holds the caret. */
export const GLASS_FIELD: GlassLayerProps = { material: 'clear', swell: false, pull: false, tint: 0.74, blur: 3.5, optics: FIELD_OPTICS }

const RING = 'var(--glass-field-ring,var(--ring,#3b82f6))'
const INVALID = 'var(--glass-field-invalid,var(--destructive,#ef4444))'

export const GLASS_FIELD_CSS = `
[data-glass-field][data-glass-ready]>:is(input,textarea){background:transparent!important;border-color:transparent!important;box-shadow:none!important}
[data-glass-field][data-glass-ready]::after{content:'';position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;transition:box-shadow .15s}
[data-glass-field][data-glass-ready]:has(:is(input,textarea):focus-visible)::after{box-shadow:0 0 0 1.5px ${RING},0 0 0 4px color-mix(in oklab,${RING} 40%,transparent)}
[data-glass-field][data-glass-ready]:has([aria-invalid=true])::after{box-shadow:0 0 0 1.5px ${INVALID},0 0 0 4px color-mix(in oklab,${INVALID} 35%,transparent)}
[data-glass-field][data-glass-ready][data-glass-tone=dark]{color:#fff}
[data-glass-field][data-glass-ready][data-glass-tone=light]{color:#171717}
[data-glass-field][data-glass-ready] :is(input,textarea)::placeholder{color:color-mix(in srgb,currentColor 60%,transparent)}
[data-glass-field][data-glass-ready] :is(svg,[data-slot=input-group-addon],[data-slot=input-group-text]){color:color-mix(in srgb,currentColor 65%,transparent)}
@media (prefers-reduced-motion:reduce){[data-glass-field][data-glass-ready]::after{transition:none}}
`

/** On the element that is the field's body: glass while it is within `near` of the viewport. */
export function glassField({ near = '120px', options = GLASS_FIELD }: { near?: string; options?: GlassLayerProps } = {}): Attachment<HTMLElement> {
  return (host) => {
    injectGlassCss('liquid-glass-field', GLASS_FIELD_CSS)
    host.setAttribute('data-glass-field', '')
    let stop: (() => void) | undefined
    const hold = () => {
      stop ??= $effect.root(() => glass(options)(host))
    }
    const drop = () => {
      stop?.()
      stop = undefined
    }
    const watch = new IntersectionObserver(([entry]) => (entry.isIntersecting ? hold() : drop()), { rootMargin: near })
    watch.observe(host)
    return () => {
      watch.disconnect()
      drop()
      host.removeAttribute('data-glass-field')
    }
  }
}
