/**
 * The glass drops its host's box-shadow once it has drawn (`[data-glass-ready]`), and a Tailwind
 * focus ring is a box-shadow, so the keyboard focus indicator would go with it. `keepFocusRing()`
 * gives a focused host (or one holding the focus, as a composer rings round its textarea) back the
 * ring its own `ring-*` classes ask for, from Tailwind's `--tw-ring-*` variables, and nothing else:
 * its drop shadow stays dropped. Fields draw their ring themselves (`glassField`), and a host that
 * keeps its box-shadow (`data-glass-keep-shadow`) still has its ring in it.
 */
import { injectGlassCss } from '../core/glass-layer.svelte'

export const GLASS_FOCUS_RING_CSS = `[data-glass-ready]:not([data-glass-field],[data-glass-keep-shadow]):is(:focus-visible,:has(:focus-visible)){box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000)!important}`

export function keepFocusRing(): void {
  injectGlassCss('liquid-glass-focus-ring', GLASS_FOCUS_RING_CSS)
}
