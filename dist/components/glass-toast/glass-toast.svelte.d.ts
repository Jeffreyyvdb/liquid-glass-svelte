import type { toast as pageToaster } from '@ui-sdk/svelte/toast';
import type { GlassOptics } from '../../core/glass-layer.svelte';
/**
 * The toast's own glass: that of every surface that opens over the page (Dialog's pane,
 * GlassPopup's surfaces and the accordion have the same values). Card's saturation under a 60%
 * tint (white, or black on a dark page), a 10.25 px frost that lets 11% of the sharp page through
 * and is a little heavier at the rim, a bend that stays close to the edge, and a 0.3 px line:
 * black at 8% on light glass, white at 79% on dark. No light of its own: a toast is a surface.
 */
export declare const TINT = 0.6;
export declare const BLUR = 10.25;
export declare const OPTICS: GlassOptics;
export declare const DARK: {
    tintColor: string;
    borderColor: string;
    borderAlpha: number;
};
/**
 * The toasts travel over a page that stays where it is: back as a newer one arrives, apart as
 * the stack opens, aside under a swipe. Each takes its picture of that page this many px wider
 * than itself and reads from it while it moves, instead of picturing the page again on every
 * frame; one that goes further takes one more. A toast keeps its width (`fixedWidth`), so its
 * canvas ends 8 px past it: on a phone a toast stands 16 px from the edge of the screen, and
 * nothing of it may reach past that edge (iOS would count it into the width of the page).
 */
export declare const SLACK: {
    x: number;
    y: number;
    fixedWidth: boolean;
};
/** The gap between the toasts of an open stack (px). (Closed, each toast behind the newest shows 10 px past the one before it and is 5% smaller: PLACE, below.) */
export declare const GAP = 10;
/** The header of an open list: how tall its row is, and the room it takes with the gap under it (px). */
export declare const ROW = 44;
export declare const HEAD: number;
/**
 * The header's row has no glass to show: no tint, no line, no bend, no light and no shadow, and
 * no edge. It only frosts the page behind it, so the list's name reads over whatever the list
 * covers, and the frost has nowhere it begins: it reaches `x` px past the row on either side,
 * `top` px above it and `bottom` px below, and grows from nothing at that edge to `peak` of the
 * toasts' own blur `rampX` px in from the sides, `rampTop` px in from the top and `rampBottom`
 * px in from the bottom. It is `layers` layers of the page's own backdrop blur, each more
 * blurred than the one before it and begun a step further in, so the blur grows instead of a
 * blurred page fading in over a sharp one. Each blurs what the ones before it left, so in the
 * middle they add up to that blur (the square root of the sum of their squares). The least
 * blurred stays near 2 px: WebKit draws a blur of under two device px badly. The stack stands
 * 16 px from the edges of the screen, nearer than `x`: the frost is cut where the screen ends
 * (iOS would count what reaches past the edge into the width of the page), and its masks keep the
 * places they have uncut (`cut`). With no `rampBottom` it ends under the first toast. Read as the
 * header renders, so /toast-lab can tune it.
 */
export declare const HAZE: {
    x: number;
    top: number;
    bottom: number;
    rampX: number;
    rampTop: number;
    rampBottom: number;
    layers: number;
    peak: number;
};
/** HAZE's layers for the toasts' blur of `blur` px, cut by `cut` px at the sides: how blurred each is, and its mask. */
export declare function hazeLayers(blur: number, cut: {
    left: number;
    right: number;
}): {
    blur: string;
    mask: string;
}[];
/**
 * A toast comes up once the page has leant in half way: `wait` is that share of the lean's time
 * (GATHER.in). It then grows from `from` of its size on a spring, a little past its size and
 * settled, while it fades up; the page lets go under it as it lands. The spring is the one
 * Dialog's pane rises on: mass 1, stiffness 256, damping 19.2 (omega 16, zeta 0.6). The page
 * softens around the place it leans in towards in a ring of blur `haze` px wide, wider for a
 * toast than for anything else that leans the page (GATHER.haze in glass-gather.ts, which Sweep
 * keeps). Read as each toast arrives, so /toast-lab can tune them.
 */
export declare const ARRIVE: {
    wait: number;
    from: number;
    mass: number;
    stiffness: number;
    damping: number;
    haze: number;
};
/**
 * A toast goes where it stands, as a notification does when its cross is pressed: within `time`
 * seconds what it says blurs away (to `blur` px, a fifth of that on the very first frame), and
 * the glass fades as it grows to `scale` of its size, so the page shows sharp through it before
 * it has gone. The cross in its corner is gone on that first frame. Closed from its corner or
 * with a button, left by itself or cleared with the list, every toast goes this way; one that is
 * swiped away does too, on its way off to the side. Read as each toast arrives, so /toast-lab
 * can tune them.
 */
export declare const LEAVE: {
    time: number;
    blur: number;
    scale: number;
};
/** How long after a toast is shown the page begins to lean in for it (ms): by then a toast that was only passing through has gone. */
export declare const LEAD = 48;
/**
 * A spring from 0 to 1 as a CSS `linear()` easing and the time it is sampled over (s): until it
 * is within a five-hundredth of its rest, in 24 steps. CSS runs it, so the toast needs no frame
 * of script to arrive.
 */
export declare function springEasing({ mass, stiffness, damping }: {
    mass: number;
    stiffness: number;
    damping: number;
}): {
    time: number;
    easing: string;
};
export declare const FALLBACK = "border border-black/8 bg-white/(--glass-toast-tint) text-neutral-900 backdrop-blur-(--glass-toast-blur) backdrop-saturate-150 dark:border-white/8 dark:bg-black/(--glass-toast-tint) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900";
/**
 * A toast's place in the stack, from what UI SDK measures (`--toast-index`, `--toast-offset`,
 * `--toast-height`, `--toast-front-height`, and the region's `--toast-count` and
 * `--toast-stack-height`). Closed, the toasts behind the newest are as tall as it, a little
 * smaller each, and show 10 px under it; open, each stands under the ones before it, below the
 * list's header. The stack looks the same on both sides of the screen, the newest on top and the
 * rest under it: at the top it hangs from its place (FROM_TOP), at the bottom it stands on it
 * (FROM_BOTTOM), so the newest is lifted by whatever is under it. Which of the two it
 * is, pile or list, is one number the toaster writes (`--glass-toast-open`, 0 or 1): every measure here is
 * mixed by it, so the stack opens and closes as one transition. A swipe moves a toast by
 * `--toast-swipe-x` / `-y`, with no transition. It leaves the way it was swiped, or goes where
 * it stands (LEAVE, above): a little larger than the size its place in the stack gives it.
 * A toast on its way out keeps the place it had (`--glass-toast-index`, `--glass-toast-offset`,
 * `--glass-toast-count` and `--glass-toast-stack`, written by GlassToast as it begins to leave): UI SDK lays out only the toasts that stay, and
 * one dismissed along with those in front of it is handed the front's place as it goes.
 */
export declare const PLACE = "absolute inset-x-0 origin-bottom z-[calc(100-var(--glass-toast-index,var(--toast-index)))] h-[calc(var(--glass-toast-open)*var(--toast-height)+(1-var(--glass-toast-open))*var(--toast-front-height))] data-[front]:h-(--toast-height) [translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))] [scale:calc(1-(1-var(--glass-toast-open))*var(--glass-toast-index,var(--toast-index))*0.05)]";
/** From the top of the region, downwards: by the toasts before it and the header (a list), or 10 px for each (a pile). */
export declare const FROM_TOP = "top-0 [--y:calc(var(--glass-toast-open)*(var(--glass-toast-offset,var(--toast-offset))+var(--glass-toast-index,var(--toast-index))*var(--glass-toast-gap)+var(--glass-toast-head))+(1-var(--glass-toast-open))*var(--glass-toast-index,var(--toast-index))*10px)]";
/** From the bottom of the region, upwards: by the toasts after it (`--glass-toast-after` is how many), which is the stack less itself and those before it (a list), or 10 px for each (a pile). */
export declare const FROM_BOTTOM = "bottom-0 [--glass-toast-after:max(0,var(--glass-toast-count,var(--toast-count))-1-var(--glass-toast-index,var(--toast-index)))] [--y:calc(-1*(var(--glass-toast-open)*(var(--glass-toast-stack,var(--toast-stack-height))-var(--glass-toast-offset,var(--toast-offset))-var(--toast-height,0px)+var(--glass-toast-after)*var(--glass-toast-gap))+(1-var(--glass-toast-open))*var(--glass-toast-after)*10px))]";
export declare const MOTION = "[transition:translate_.45s_cubic-bezier(.22,1,.36,1),scale_.45s_cubic-bezier(.22,1,.36,1),height_.45s_cubic-bezier(.22,1,.36,1),opacity_.25s_ease-out] data-[arriving]:[transition:opacity_.2s_ease-out_var(--glass-toast-wait),scale_var(--glass-toast-time,.6s)_var(--glass-toast-spring,linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1))_var(--glass-toast-wait),translate_.45s_cubic-bezier(.22,1,.36,1),height_.45s_cubic-bezier(.22,1,.36,1)] data-[starting-style]:opacity-0 data-[starting-style]:[transition:none] data-[starting-style]:data-[front]:[scale:var(--glass-toast-from,0.8)] data-[ending-style]:opacity-0 motion-safe:data-[ending-style]:[scale:calc((1-(1-var(--glass-toast-open))*var(--glass-toast-index,var(--toast-index))*0.05)*var(--glass-toast-leave-scale,1.03))] data-[ending-style]:[transition:opacity_var(--glass-toast-leave,.15s)_ease-out,scale_var(--glass-toast-leave,.15s)_ease-out,translate_.3s_cubic-bezier(.32,.72,0,1)] data-[ending-style]:data-[swipe-direction=left]:[translate:-110%_var(--y)] data-[ending-style]:data-[swipe-direction=right]:[translate:110%_var(--y)] data-[ending-style]:data-[swipe-direction=up]:[translate:0_calc(var(--y)-100%)] data-[ending-style]:data-[swipe-direction=down]:[translate:0_calc(var(--y)+100%)] data-[swiping]:[transition:none] motion-reduce:[transition-property:opacity]! motion-reduce:[transition-delay:0s]!";
/** The buttons on a toast: the action is a soft pill in the toast's own tone, the cancel plain text. */
export declare const BUTTON = "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap outline-none transition-[background-color,scale,opacity] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 data-[pending]:opacity-60";
export type Glass = {
    tint: number;
    blur: number;
    optics: GlassOptics;
    side: 'top' | 'bottom';
    gather: boolean;
    moved: (host: HTMLElement | null) => void;
    seen: (region: HTMLElement) => void;
};
/**
 * The glass follows its host. A toast is moved by CSS (the stack's transitions, a swipe), so
 * nothing tells its glass: while any toast may be moving, every host is measured at the start of
 * the engine's frame, before the glass draws, and one that changed is told (`glass-measure`): it
 * is then drawn where it is on that same frame, from the picture it already has. A quarter of a
 * second after the last of them came to rest, the measuring stops.
 * (Upstream's `useFollow`: call it where effects can be made. It returns what tells a host to follow.)
 */
export declare function createFollow(): (host: HTMLElement | null) => void;
/** Upstream's `useOneStand`: call it where effects can be made. Both are read again when they change. */
export declare function createOneStand(toasterOf: () => typeof pageToaster, placeOf: () => string): void;
type Ref<T> = {
    current: T;
};
/**
 * The body of upstream's GlassToast effect, unchanged from `const host` down: it runs once, as the
 * toast arrives, and returns its cleanup. `inner` is the toast's content box, whose parent is the host.
 */
export declare function bindToast(inner: Ref<HTMLDivElement | null | undefined>, { side, gather, moved, seen }: Glass, setArriving: (arriving: boolean) => void): (() => void) | undefined;
export {};
