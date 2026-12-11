import { CarouselViewport } from '@ui-sdk/svelte/carousel';
import type { ComponentProps } from 'svelte';
import { CAROUSEL } from './glass-carousel';
export type GlassCarouselSlidesProps = {
    /** The window onto the slides (its corners: `rounded-[20px]` by default). */
    class?: string;
    /** The row of slides inside it (the gap between two: `gap-4` by default). Upstream's `contentClassName`. */
    contentClass?: string;
    /**
     * The slides go out of focus and fade away at the window's two ends (default true). `false`
     * cuts them off. An object changes how wide an end is (`edge`, a CSS length: `cqw` is a share
     * of the carousel's own width) and how blurred a slide is at the very edge (`blur`, px; 0: the
     * ends only fade).
     */
    fade?: boolean | {
        edge?: string;
        blur?: number;
    };
    /**
     * Thick glass on the window's two ends, which bends the slides that pass under it; the blur and
     * the fade lie over it (default false). `true` is the kit's glass (`CAROUSEL.bend`); an object
     * changes some of its numbers.
     */
    bend?: boolean | Partial<typeof CAROUSEL.bend>;
} & ComponentProps<typeof CarouselViewport>;
declare const GlassCarouselSlides: import("svelte").Component<GlassCarouselSlidesProps, {}, "">;
type GlassCarouselSlides = ReturnType<typeof GlassCarouselSlides>;
export default GlassCarouselSlides;
