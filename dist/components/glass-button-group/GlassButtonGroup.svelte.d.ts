import { Toolbar } from '@ui-sdk/svelte/toolbar';
import type { ComponentProps, Snippet } from 'svelte';
import type { GlassTempo } from '../../vendor/engine';
import type { GlassMaterial } from '../../core/glass-layer.svelte';
import type { GlassButtonGroupOrientation, GlassButtonGroupSize } from './context';
export type GlassButtonGroupProps = {
    children?: Snippet;
    /** This group holds groups of its own: it draws no glass and only spaces them (side by side, or stacked). */
    groups?: boolean;
    /** Side by side (default) or stacked. */
    orientation?: GlassButtonGroupOrientation;
    /** Height of a horizontal group: 32, 40 or 48 px. Its items follow. */
    size?: GlassButtonGroupSize;
    /** Glass look. Default `tinted`: white, or the colour of your own `bg-*` class. `clear` bends the page behind it. */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the backdrop (0–1). */
    tint?: number;
    /** Stops every item from being used. They stay reachable with the arrow keys, so the group keeps its tab stop. */
    disabled?: boolean;
    /** Whether the arrow keys wrap from the last item to the first (default true). Set on the outermost group. */
    loop?: boolean;
    /** `quick`: a label or an icon that changes comes in over 250 ms instead of about 400 (Emil Kowalski's timings). Default: the page's tempo (`setGlassTempo`), else `default`. Set on the outermost group. */
    tempo?: GlassTempo;
    class?: string;
} & ComponentProps<typeof Toolbar>;
declare const GlassButtonGroup: import("svelte").Component<GlassButtonGroupProps, {}, "">;
type GlassButtonGroup = ReturnType<typeof GlassButtonGroup>;
export default GlassButtonGroup;
