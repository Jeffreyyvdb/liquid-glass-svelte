import { CarouselIndicatorGroup } from '@ui-sdk/svelte/carousel';
import type { ComponentProps } from 'svelte';
import type { GlassMaterial } from '../../core/glass-layer.svelte';
export type GlassCarouselIndicatorsProps = {
    class?: string;
    /** The pill's glass: `clear` bends the page behind it, `tinted` takes its colour from your `bg-*` class (default `clear`). */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the page behind it (0–1). */
    tint?: number;
    /** How many slides there are, for the first paint on the server: the carousel knows only once it has measured them. */
    count?: number;
    /** Names a slide's dot for screen readers (default `Slide 1`, `Slide 2`…). */
    label?: (slide: number) => string;
} & ComponentProps<typeof CarouselIndicatorGroup>;
declare const GlassCarouselIndicators: import("svelte").Component<GlassCarouselIndicatorsProps, {}, "">;
type GlassCarouselIndicators = ReturnType<typeof GlassCarouselIndicators>;
export default GlassCarouselIndicators;
