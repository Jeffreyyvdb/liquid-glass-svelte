import type { GlassMaterial } from '../../core/glass-layer.svelte';
import type { GlassButtonGroupSize } from './context';
export declare const bodies: Record<GlassButtonGroupSize, {
    pad: string;
    stacked: string;
}>;
export declare const rules: Record<GlassButtonGroupSize, string>;
export declare const items: Record<GlassButtonGroupSize, string>;
export declare const pads: Record<GlassButtonGroupSize, number>;
/** The space between an item's icon and its word (px), as `items` has it. */
export declare const gaps: Record<GlassButtonGroupSize, number>;
/** How long a word a finger brought stays after the finger has lifted (ms). */
export declare const TOUCH_HOLD = 1200;
export declare const STACKED: {
    shadowOffset: number;
    shadowSoftness: number;
};
export declare const WHITE = "bg-white text-neutral-900";
export declare const fallback: Record<GlassMaterial, string>;
