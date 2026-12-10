import type { GlassTokens } from '../vendor/controls/glass/tokens';
export declare const BOX = 100;
export type GlassCapOptions = {
    box: number;
    radius: number;
    on: boolean;
    pressed: () => boolean;
    swell: number;
    /** Colour of the box while checked: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
    color?: string;
    drawMark: (ctx: CanvasRenderingContext2D, progress: number, cx: number, cy: number, box: number, tokens: GlassTokens) => void;
};
/**
 * Shared by Checkbox and RadioGroup: a glass cap over a recessed box whose mark draws beneath it.
 * (Upstream takes the options and returns the `<canvas>`. Here the options are a function, read
 * fresh on every frame, and it returns `canvas`, an attachment for a `<canvas>`, and `style`, the
 * CSS that puts that canvas over the box. Call it in a component's script.)
 */
export declare function createGlassCap(options: () => GlassCapOptions): {
    canvas: import("svelte/attachments").Attachment<HTMLCanvasElement>;
    readonly style: string;
};
