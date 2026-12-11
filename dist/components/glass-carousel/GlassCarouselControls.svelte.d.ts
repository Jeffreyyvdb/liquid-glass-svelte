import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
export type GlassCarouselControlsProps = {
    /** The controls, when you write them yourself. Left out: play (when the carousel has an `interval`), the dots, previous and next. */
    children?: Snippet;
    class?: string;
} & HTMLAttributes<HTMLDivElement>;
declare const GlassCarouselControls: import("svelte").Component<GlassCarouselControlsProps, {}, "">;
type GlassCarouselControls = ReturnType<typeof GlassCarouselControls>;
export default GlassCarouselControls;
