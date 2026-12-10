import { Accordion } from '@ui-sdk/svelte/accordion';
import type { ComponentProps } from 'svelte';
import type { GlassOptics } from '../../core/glass-layer.svelte';
import type { GlassTempo } from '../../vendor/engine';
import type { GlassAccordionVariant } from './glass-accordion';
export type GlassAccordionProps = {
    /** `pills` (default): pills that each open into a card. `tiles`: a block of tiles that part to let one open. */
    variant?: GlassAccordionVariant;
    /** Tiles: whether the height goes a little past its size before it settles (default true). `false`: it settles without a bounce. */
    bounce?: boolean;
    /** `quick`: a pill grows into its card in 300 ms and shrinks in 250, tiles part and close in 250 with a subtler bounce (Emil Kowalski's timings), not 450 ms and about 650. Default: the page's tempo (`setGlassTempo`), else `default`. */
    tempo?: GlassTempo;
    /** The glass: how much tint covers the page (0–1, default 0.6: white on a light page, black on a dark one). */
    tint?: number;
    /** The glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
    blur?: number;
    /** Fine-tuning of the glass: tint colour, the rim line, frost mix, bend. Merged over the accordion's own. */
    optics?: GlassOptics;
    class?: string;
} & ComponentProps<typeof Accordion>;
declare const GlassAccordion: import("svelte").Component<GlassAccordionProps, {}, "value">;
type GlassAccordion = ReturnType<typeof GlassAccordion>;
export default GlassAccordion;
