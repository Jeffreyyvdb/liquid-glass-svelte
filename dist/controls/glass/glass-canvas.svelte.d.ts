import type { Attachment } from 'svelte/attachments';
import type { GlassViewSpec, GlassViewStats } from '../../vendor/controls/glass/runtime';
/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in plain variables and simply return a new spec.
 * (Upstream takes the spec and returns `canvasRef`. Here the spec is a function, and `canvas` is
 * an attachment for the `<canvas>`. Call it in a component's script.)
 *
 * Upstream repaints after every React render. Svelte has no such render, and the `step` and `draw`
 * of a spec read their state only when the renderer calls them, where nothing is tracked. So what
 * they read goes in `repaintOn`: a function that reads it (a prop, the checked state, a colour),
 * and a change to any of it repaints once. What `spec` reads itself (a size) is followed as well.
 */
export declare function useGlassCanvas(spec: () => GlassViewSpec, repaintOn?: () => unknown): {
    canvas: Attachment<HTMLCanvasElement>;
    invalidate: () => void | undefined;
    stats: () => GlassViewStats;
};
