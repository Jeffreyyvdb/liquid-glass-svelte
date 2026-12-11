import { CarouselItem } from '@ui-sdk/svelte/carousel';
import type { ComponentProps } from 'svelte';
export type GlassCarouselItemProps = {
    class?: string;
} & ComponentProps<typeof CarouselItem>;
declare const GlassCarouselItem: import("svelte").Component<GlassCarouselItemProps, {}, "">;
type GlassCarouselItem = ReturnType<typeof GlassCarouselItem>;
export default GlassCarouselItem;
