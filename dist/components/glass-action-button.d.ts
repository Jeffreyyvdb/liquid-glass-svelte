import type { SWEEP, SweepFrom } from '../vendor/glass-sweep';
import type { GlassMaterial } from '../core/glass-layer.svelte';
export type GlassActionState = 'idle' | 'pending' | 'success';
/** The page's turn on a success: `sweepPage`'s own options, with the action as its work. */
export type GlassActionSweep = {
    /**
     * Turns the page as the band leaves: a navigation, or a state update (flushed for you). It runs
     * inside a view transition, so the new page has to be there when it returns or resolves.
     * Left out, the band crosses the page as it is, and the button's success is what has changed.
     */
    change?: () => unknown;
    /** Where the band comes from: a side of the screen, or `center`, a ring out of the button. Default: `SWEEP.from`. */
    from?: SweepFrom;
    /** Four colours of your own (hex), from the back of the band's wake to its front; `null` is the kit's palette. Default: `SWEEP.colors`. */
    colors?: readonly string[] | null;
    /** Numbers of `SWEEP` for this button's turn alone (a palette of its own, say), as `sweepPage` takes them. `from` and `colors` win over it. */
    tune?: Partial<typeof SWEEP>;
};
export declare const sizes: {
    sm: {
        host: string;
        drop: string;
        apart: number;
        merged: number;
        cap: number;
    };
    md: {
        host: string;
        drop: string;
        apart: number;
        merged: number;
        cap: number;
    };
    lg: {
        host: string;
        drop: string;
        apart: number;
        merged: number;
        cap: number;
    };
};
export declare const MERGED_SHIFT = 3;
export declare const fallback: Record<GlassMaterial, string>;
export declare const LETTER: {
    duration: number;
    gap: number;
};
export declare const RISE = 0.25;
export declare const CHECK = 0.54;
export declare const SUCCESS_WAIT = 0.6;
export declare const LETTERS_CSS = "\n@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}\n[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}\n@keyframes glass-fade{from{opacity:0}}\n@media (prefers-reduced-motion:reduce){[data-glass-letter]{animation:glass-fade .15s ease-out both}}\n";
export declare const fade: (to: string) => string;
export declare const LABEL_MASK: string;
export declare const BEND = "scale:var(--glass-bend, 1)";
export declare const ease = "duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none";
export declare const svg: {
    readonly viewBox: "0 0 24 24";
    readonly fill: "none";
    readonly stroke: "currentColor";
    readonly 'stroke-linecap': "round";
    readonly 'stroke-linejoin': "round";
    readonly 'aria-hidden': true;
};
