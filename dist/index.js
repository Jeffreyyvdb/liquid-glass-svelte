// Liquid Glass UI for Svelte 5: glass components drawn by one dependency-free WebGL2 engine, with
// their behaviour from UI SDK (@ui-sdk/core, @ui-sdk/svelte). A port of bilalgursen/liquid-glass;
// PORTING.md maps each upstream file to its port.
// The engine and its helpers, upstream's own code.
export * from './vendor/engine';
export * from './vendor/dom-snapshot';
export * from './vendor/glass-sweep';
// The glass on any element: `glass()` attaches it, GlassLayer is upstream's markup for it.
export { glass, bindGlass, lightGlass, followGlass, whenSettled, useGlassTempo, ensureGlassStyles, injectGlassCss, GLASS_CSS, GLASS_REVEAL, GLASS_CANVAS_STYLE, } from './core/glass-layer.svelte';
export { default as GlassLayer } from './core/GlassLayer.svelte';
export { default as GlassStyles } from './core/GlassStyles.svelte';
export { default as GlassSwap } from './core/GlassSwap.svelte';
export { default as GlassReveal } from './core/GlassReveal.svelte';
// The travelling lens of a segmented control, on your own options.
export { glassLens, bindGlassLens, GLASS_LENS_CANVAS_STYLE } from './core/glass-lens.svelte';
// GlassPopup makes a popup (a select's list, a menu, a popover) one body with the control that opens it: on a neck (`stretch`), over the control (`morph`) or grown out of it (`grow`).
export { createGlassPopup, setGlassPopupContext, getGlassPopupContext, GLASS_POPUP_CSS, OVER_CENTER, OVER_EDGE, SURFACE_CARD, } from './core/glass-popup.svelte';
export { default as GlassPopupSurface } from './core/GlassPopupSurface.svelte';
export { default as GlassPopupAnchor } from './core/GlassPopupAnchor.svelte';
export { default as GlassPopupText } from './core/GlassPopupText.svelte';
export { glassQueue } from './core/glass-queue';
export { useSyncedState, useElementSize, focusRing } from './controls/shared.svelte';
export { useGlassCanvas } from './controls/glass/glass-canvas.svelte';
export { default as GlassButton } from './components/GlassButton.svelte';
export * from './components/glass-dropdown-menu';
