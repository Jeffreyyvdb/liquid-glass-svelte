// Port of upstream's `glass-action-button.tsx` (see PORTING.md). The constants are upstream's,
// unchanged, but for the two style objects (`LABEL_MASK`, `BEND`), which are CSS strings here:
// Svelte writes a `style` attribute from a string. The React glue is GlassActionButton.svelte
// beside this file.
//
// GlassActionButton — a button for one async action, whose arrow is a separate glass droplet.
// Press it and the droplet melts into the body (the kit's one gooey effect) and stays merged
// while the action runs and after it succeeds:
//
//   idle      [ Deploy ]  ( → )      the arrow floats apart as a droplet
//   pending   [ Deploying     ◌ ]    merged; a spinner turns where the arrow was
//   success   [ Deployed      ✓ ]    still merged; a check draws itself in, and the glass
//                                    swells, stretching the label with it. It
//                                    stays swollen until the label is in, waits, then lets go
//
//   <GlassActionButton
//     material="tinted"
//     class="bg-neutral-900 text-white"
//     label="Deploy"
//     pendingLabel="Deploying"
//     successLabel="Deployed"
//     onAction={deploy}            // return the promise: pending lasts until it settles
//   />
//
// If the action throws, the droplet splits off again, `errorLabel` takes the label's place until the next press and `onActionError` is called.
// `resetAfter` (ms) splits it off again after a success; by default it stays merged.
// Change `resetKey` to split it off yourself ("Start over"): the button stays mounted, so
// the droplet springs out and the label morphs back instead of snapping.
// A label that is plain text changes letter by letter, each coming out of a blur and the dark;
// any other label rises in as one piece.
//
// `sweep` is for the one action that turns the whole page (Publish, Pay, Sign in): the page leans
// in towards where the band will come from (the top of the screen, unless `from` says otherwise)
// while the action runs, and when it succeeds a band of colour crosses the screen with the next
// page behind it. It is `sweepPage` of glass-sweep.ts, called from the button, which is left as
// it is, live, while the page leans in.
// After glimm's "Publish" demo (glimm.dev, MIT, Noman Ijaz), the one captioned "Click Publish":
// its button calls the page effect with the button's middle (`at`; here it is where the band
// comes from, as `sweepFrom` gives it), the request (`work`) and the route change (`change`), and shows "Publishing" and a spinner meanwhile. That effect is the one
// glass-sweep.ts is ported from, so nothing of it is written again here: this file hands the
// sweep its own action as the work, and lands its success inside the change.
// Without WebGL2 it is a plain button with a divider. COPY VERBATIM. MIT.

import type { SWEEP, SweepFrom } from '../vendor/glass-sweep'
import type { GlassMaterial } from '../core/glass-layer.svelte'

export type GlassActionState = 'idle' | 'pending' | 'success'

/** The page's turn on a success: `sweepPage`'s own options, with the action as its work. */
export type GlassActionSweep = {
  /**
   * Turns the page as the band leaves: a navigation, or a state update (flushed for you). It runs
   * inside a view transition, so the new page has to be there when it returns or resolves.
   * Left out, the band crosses the page as it is, and the button's success is what has changed.
   */
  change?: () => unknown
  /** Where the band comes from: a side of the screen, or `center`, a ring out of the button. Default: `SWEEP.from`. */
  from?: SweepFrom
  /** Four colours of your own (hex), from the back of the band's wake to its front; `null` is the kit's palette. Default: `SWEEP.colors`. */
  colors?: readonly string[] | null
  /** Numbers of `SWEEP` for this button's turn alone (a palette of its own, say), as `sweepPage` takes them. `from` and `colors` win over it. */
  tune?: Partial<typeof SWEEP>
}

// The droplet is as tall as the button. Apart, the body keeps 1.625 × that free at its end
// (droplet + gap); merged, just the icon's slot (below). The difference is a spacer that springs
// closed (a child, so the glass re-reading the host's colours never cuts its transition).
export const sizes = {
  sm: { host: 'h-8 pl-4 text-[13px]', drop: 'size-8 [&_svg]:size-3.5', apart: 52, merged: 30, cap: 32 },
  md: { host: 'h-10 pl-5 text-sm', drop: 'size-10 [&_svg]:size-4', apart: 65, merged: 36, cap: 40 },
  lg: { host: 'h-12 pl-6 text-[15px]', drop: 'size-12 [&_svg]:size-[18px]', apart: 78, merged: 42, cap: 48 },
}
// Merged, the icon is no longer a droplet of its own: it sits by the label as an icon in a
// button does. What is drawn of it ends 5/6 of the left padding from the edge (16 → 13,
// 20 → 17, 24 → 20: a round end needs less room beside an icon than beside text) and starts a
// third of the left padding after the label. `merged` is that slot, measured on the icon's box
// (what is drawn sits an eighth of it inside); the icon moves this far in from the droplet's centre.
export const MERGED_SHIFT = 3

export const fallback: Record<GlassMaterial, string> = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear:
    'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

// Letter by letter: each letter takes 0.25s on a strong ease-out (Emil Kowalski's timing) and
// starts 0.01s after the one before it, whatever the page's tempo.
export const LETTER = { duration: 0.25, gap: 0.01 }
// A label in one piece takes 0.25s (glass-in, at the quick tempo the host always has); the check has drawn itself 0.54s in (glass-draw).
export const RISE = 0.25
export const CHECK = 0.54
// On a success the glass stays swollen until the label and the check are in, and this much longer (seconds).
export const SUCCESS_WAIT = 0.6
export const LETTERS_CSS = `
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-letter]{animation:glass-fade .15s ease-out both}}
`

// The label's box fades out at its edges instead of cutting what is in it (a letter's blur).
export const fade = (to: string) => `linear-gradient(${to},transparent,#000 8px,#000 calc(100% - 8px),transparent)`
export const LABEL_MASK = `mask-image:${fade('to right')},${fade('to bottom')};mask-composite:intersect;-webkit-mask-image:${fade('to right')},${fade('to bottom')};-webkit-mask-composite:source-in`

// When the action succeeds the glass swells once (GlassLayer's `pulse`): the label and the icon stretch with it.
export const BEND = 'scale:var(--glass-bend, 1)'

export const ease = 'duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none'

export const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': true } as const
