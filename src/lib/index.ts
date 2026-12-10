// Liquid Glass UI for Svelte 5: glass components drawn by one dependency-free WebGL2 engine, with
// their behaviour from UI SDK (@ui-sdk/core, @ui-sdk/svelte). A port of bilalgursen/liquid-glass;
// PORTING.md maps each upstream file to its port.

// The engine and its helpers, upstream's own code.
export * from './vendor/engine'
export * from './vendor/dom-snapshot'
export * from './vendor/glass-sweep'
// (Types only: the controls' renderer is a chunk of its own, loaded when a control is on the page.)
export type { GlassViewHandle, GlassViewSpec, GlassViewStats } from './vendor/controls/glass/runtime'

// The glass on any element: `glass()` attaches it, GlassLayer is upstream's markup for it.
export {
  glass,
  bindGlass,
  lightGlass,
  followGlass,
  whenSettled,
  useGlassTempo,
  ensureGlassStyles,
  injectGlassCss,
  GLASS_CSS,
  GLASS_REVEAL,
  GLASS_CANVAS_STYLE,
  type GlassLayerProps,
  type GlassMaterial,
  type GlassDroplet,
  type GlassOptics,
} from './core/glass-layer.svelte'
export { default as GlassLayer } from './core/GlassLayer.svelte'
export { default as GlassStyles } from './core/GlassStyles.svelte'
export { default as GlassSwap } from './core/GlassSwap.svelte'
export { default as GlassReveal } from './core/GlassReveal.svelte'

// The travelling lens of a segmented control, on your own options.
export { glassLens, bindGlassLens, GLASS_LENS_CANVAS_STYLE, type GlassLensProps } from './core/glass-lens.svelte'

// GlassPopup makes a popup (a select's list, a menu, a popover) one body with the control that opens it: on a neck (`stretch`), over the control (`morph`) or grown out of it (`grow`).
export {
  createGlassPopup,
  setGlassPopupContext,
  getGlassPopupContext,
  GLASS_POPUP_CSS,
  OVER_CENTER,
  OVER_EDGE,
  SURFACE_CARD,
  type GlassPopup,
  type GlassPopupContext,
  type GlassPopupFrom,
  type GlassPopupOpening,
  type GlassPopupOptions,
} from './core/glass-popup.svelte'
export { default as GlassPopupSurface } from './core/GlassPopupSurface.svelte'
export { default as GlassPopupAnchor } from './core/GlassPopupAnchor.svelte'
export { default as GlassPopupText } from './core/GlassPopupText.svelte'
export { glassQueue } from './core/glass-queue'

export { useSyncedState, useElementSize, focusRing, type Theme } from './controls/shared.svelte'
export { useGlassCanvas } from './controls/glass/glass-canvas.svelte'

export { default as GlassButton, type GlassButtonProps, type GlassButtonSize } from './components/GlassButton.svelte'
export * from './components/glass-dropdown-menu'

// fields
export * from './components/glass-tabs'
export * from './components/glass-select'
export { default as GlassInput, INPUT_SHAKE, INPUT_ERROR, type GlassInputProps, type GlassInputSize } from './components/GlassInput.svelte'
export { default as GlassInputError, type GlassInputErrorProps } from './components/GlassInputError.svelte'
export { default as GlassSearch, SEARCH, SEARCH_QUICK, type GlassSearchProps, type GlassSearchLayer, type GlassSearchItem } from './components/GlassSearch.svelte'
export { default as GlassDateReel, DATE_REEL, type GlassDateReelProps, type GlassDateReelMode } from './components/GlassDateReel.svelte'
