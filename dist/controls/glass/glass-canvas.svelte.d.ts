import type { Attachment } from 'svelte/attachments';
import type { GlassViewSpec, GlassViewStats } from '../../vendor/controls/glass/runtime';
/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in plain variables and simply return a new spec.
 * (Upstream takes the spec and returns `canvasRef`. Here the spec is a function, and `canvas` is
 * an attachment for the `<canvas>`. Call it in a component's script.)
 */
export declare function useGlassCanvas(spec: () => GlassViewSpec): {
    canvas: Attachment<HTMLCanvasElement>;
    invalidate: () => void | undefined;
    stats: () => GlassViewStats;
};
