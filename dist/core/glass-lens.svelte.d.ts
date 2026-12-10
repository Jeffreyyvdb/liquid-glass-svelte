import type { Attachment } from 'svelte/attachments';
export type GlassLensProps = {
    /** The selected value (any change slides the lens). `null` = nothing selected. */
    value: string | number | null;
    /** Drag axis. Omit to follow `aria-orientation` / `data-orientation` on the container, or the options' layout. */
    orientation?: 'horizontal' | 'vertical';
    disabled?: boolean;
};
/** Upstream's GlassLens without its markup: the lens of `canvas`'s parent, following what `read` returns. Call it where effects can be made. */
export declare function bindGlassLens(canvas: HTMLCanvasElement, read: () => GlassLensProps): void;
/** The style upstream's GlassLens gives its canvas. */
export declare const GLASS_LENS_CANVAS_STYLE = "position:absolute;z-index:30;max-width:none;pointer-events:none;width:0;height:0";
/**
 * Puts the travelling lens on the container it is attached to (upstream's `<GlassLens />`, first
 * in the container). Hand it a function, so a new `value` slides the lens and does not build it again.
 */
export declare function glassLens(options: GlassLensProps | (() => GlassLensProps)): Attachment<HTMLElement>;
