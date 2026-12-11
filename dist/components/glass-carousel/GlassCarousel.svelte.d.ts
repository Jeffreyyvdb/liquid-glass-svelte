import { Carousel } from '@ui-sdk/svelte/carousel';
import type { ComponentProps } from 'svelte';
export type GlassCarouselProps = {
    class?: string;
    /**
     * A slide's width, as a CSS length (default `min(72cqw, 308px)`; `cqw` is a share of the
     * carousel's width). In a vertical carousel it is a slide's height (default `min(60cqh, 308px)`;
     * `cqh` is a share of the carousel's height).
     */
    slideSize?: string;
    /** How tall a vertical carousel is, as a CSS length (default `32rem`; `100%` fills what it is in). A horizontal one is as tall as its slides. */
    height?: string;
} & ComponentProps<typeof Carousel>;
declare const GlassCarousel: import("svelte").Component<GlassCarouselProps, {}, "page" | "playing">;
type GlassCarousel = ReturnType<typeof GlassCarousel>;
export default GlassCarousel;
