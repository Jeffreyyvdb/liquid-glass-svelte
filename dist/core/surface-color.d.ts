import type { GlassEngine, Rgb } from '../vendor/engine';
/**
 * The colour an element sits on, as the eye sees it: each ancestor's background composited over
 * the next, down to the first opaque one or the page. Upstream's `surfaceColorOf` takes the first
 * painted background whole, so a faint hover wash (`bg-black/5`) reads as black and the glass over
 * it turns dark on a light page.
 */
export declare function surfaceRgbOf(engine: GlassEngine, el: Element | null): Rgb;
