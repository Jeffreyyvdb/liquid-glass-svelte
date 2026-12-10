import { Input } from '@ui-sdk/svelte/input';
import type { ComponentProps, Snippet } from 'svelte';
import type { GlassMaterial, GlassOptics } from '../core/glass-layer.svelte';
/** Leaves out a prop UI SDK declares so this one can give it another type. With UI SDK's index signature the key itself stays accepted, so this does not forbid a prop; `Omit` would turn every other prop into `unknown`. */
type Without<T, K extends PropertyKey> = {
    [P in keyof T as P extends K ? never : P]: T[P];
};
export type GlassInputSize = 'sm' | 'md' | 'lg';
export type GlassInputProps = {
    /** 32, 40 or 48 px tall. Default `md`. */
    size?: GlassInputSize;
    /** Inside the glass, before the text: an icon (a snippet), or text such as `https://`. Not part of the value. */
    start?: string | Snippet;
    /** Inside the glass, after the text (before the droplet): an icon (a snippet), or text such as `.com`. */
    end?: string | Snippet;
    /** A clear button that pinches off the field's end as a droplet while there is text. Default `true`. */
    clearable?: boolean;
    /** The clear button's accessible name. Write it in the page's language. Default `'Clear'`. */
    clearLabel?: string;
    /** Shake from side to side when the value fails its check (a submit, or a Field's `invalid`); inside a Field the whole Field shakes, its label and message too. Default `true`. */
    shake?: boolean;
    /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the field's own `bg-*` class. */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the backdrop (0–1, default 0.74, as Search's). */
    tint?: number;
    /** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 3.5, as Search's). */
    blur?: number;
    /** Fine-tuning of the glass (see GlassOptics). */
    optics?: GlassOptics;
    /** On the glass: its width (`w-80`, `w-full`; 18rem by default) and, for tinted glass, its `bg-*`. */
    class?: string;
    /** On the native input inside. */
    inputClass?: string;
} & Without<ComponentProps<typeof Input>, 'class' | 'size' | 'render' | 'children'> & {
    /** The field is UI SDK's input inside the glass; it renders no element of yours and has no children. */
    render?: never;
    children?: never;
};
/**
 * The shake of a value that fails its check: these steps of `translateX` (px) in this long (ms),
 * each step on this curve (motion's easeIn). Lué Studio's numbers: do not tune them casually.
 */
export declare const INPUT_SHAKE: {
    x: number[];
    ms: number;
    ease: string;
};
/**
 * GlassInputError's pill. It comes in from `from` on a spring (motion's `bounce` and
 * `visualDuration`), stays `hideAfter` ms, and goes to `leave` in `leave.ms` on `leave.ease`
 * (motion's easeOut). Lué Studio's numbers: do not tune them casually.
 */
export declare const INPUT_ERROR: {
    from: {
        y: number;
        scale: number;
        blur: number;
    };
    spring: {
        bounce: number;
        visualDuration: number;
    };
    hideAfter: number;
    leave: {
        y: number;
        scale: number;
        blur: number;
        ms: number;
        ease: string;
    };
};
/**
 * motion's spring for `bounce` and `visualDuration`, as Web Animations take it: a `linear()` curve
 * and the time it takes to settle. Stiffness (2π / (1.2 × visualDuration))², damping
 * 2 × (1 − bounce) × √stiffness, mass 1: motion's own conversion. It overshoots (scale past 1, the
 * pill a little above its place), as motion's does.
 */
export declare function springCurve({ bounce, visualDuration }: {
    bounce: number;
    visualDuration: number;
}): {
    ms: number;
    easing: string;
};
export declare const reduced: () => boolean;
/**
 * Starts an animation on the frame it was asked for, as motion does (its time counts from that
 * frame's start), not on the next one, where Web Animations would begin it: a frame sooner.
 */
export declare function now(animation: Animation): Animation;
declare const GlassInput: import("svelte").Component<GlassInputProps, {}, "value">;
type GlassInput = ReturnType<typeof GlassInput>;
export default GlassInput;
