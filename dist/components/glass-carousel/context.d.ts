import type { CarouselController } from '@ui-sdk/svelte/carousel';
import type { GlassDroplet } from '../../core/glass-layer.svelte';
/** What the parts under a carousel need of it (upstream's Shared). A function: its props may change. */
export type Shared = {
    controller: CarouselController;
    rotates: boolean;
    vertical: boolean;
};
export declare const setSharedContext: (shared: () => Shared) => () => Shared;
export declare const getSharedContext: () => (() => Shared);
/** What the pill of dots does with the play button over it while the two arrive (upstream's Arrival): nothing, one body with it, or letting it go. */
export declare const setArrivalContext: (arrival: () => GlassDroplet) => () => GlassDroplet;
export declare const getArrivalContext: () => (() => GlassDroplet);
