import { CarouselPrevious } from '@ui-sdk/svelte/carousel';
import type { ComponentProps } from 'svelte';
import type { GlassMaterial } from '../../core/glass-layer.svelte';
/** Previous and next. */
export type GlassCarouselStepProps = {
    class?: string;
    /** The button's glass: `clear` bends the page behind it, `tinted` takes its colour from your `bg-*` class (default `clear`). */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the page behind it (0–1). */
    tint?: number;
} & ComponentProps<typeof CarouselPrevious>;
/** What a `render` snippet of a step is handed. */
export type Rendered = Parameters<NonNullable<ComponentProps<typeof CarouselPrevious>['render']>>[0];
declare const GlassCarouselPrevious: import("svelte").Component<GlassCarouselStepProps, {}, "">;
type GlassCarouselPrevious = ReturnType<typeof GlassCarouselPrevious>;
export default GlassCarouselPrevious;
