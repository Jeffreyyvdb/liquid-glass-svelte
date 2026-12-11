import { CarouselPlayToggle } from '@ui-sdk/svelte/carousel';
import type { ComponentProps } from 'svelte';
import type { GlassMaterial } from '../../core/glass-layer.svelte';
export type GlassCarouselPlayProps = {
    class?: string;
    /** The button's glass: `clear` bends the page behind it, `tinted` takes its colour from your `bg-*` class (default `clear`). */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the page behind it (0–1). */
    tint?: number;
    /** What the button is called while the carousel stands still and while it turns (default `Start slide rotation`, `Pause slide rotation`). */
    labels?: {
        play: string;
        pause: string;
    };
} & ComponentProps<typeof CarouselPlayToggle>;
declare const GlassCarouselPlay: import("svelte").Component<GlassCarouselPlayProps, {}, "">;
type GlassCarouselPlay = ReturnType<typeof GlassCarouselPlay>;
export default GlassCarouselPlay;
