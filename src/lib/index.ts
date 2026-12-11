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
  GLASS_POPUP_CANVAS_STYLE,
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
export { glassPopupAnchor } from './core/glass-popup-anchor'
export { default as GlassPopupText } from './core/GlassPopupText.svelte'
export { glassQueue } from './core/glass-queue'

export { useSyncedState, useElementSize, focusRing, type Theme } from './controls/shared.svelte'
export { useGlassCanvas } from './controls/glass/glass-canvas.svelte'
// What Switch and RangeSlider draw with, for an app that draws a control of its own on useGlassCanvas.
export { drawTrack, scaleOptics } from './vendor/controls/glass/draw'
export { PRESS, saturate, sliderOptics, pressedLens, type GlassOptics as ControlOptics } from './vendor/controls/glass/physics'

export { default as GlassButton, type GlassButtonProps, type GlassButtonSize } from './components/GlassButton.svelte'
export * from './components/glass-dropdown-menu'

// surfaces
export { default as GlassCard, CARD_OPTICS as GLASS_CARD_OPTICS, type GlassCardProps } from './components/GlassCard.svelte'
export * from './components/glass-menu'
export * from './components/glass-popover'
export * from './components/glass-dialog'
export * from './components/glass-carousel'
export { default as GlassPopupReset } from './core/GlassPopupReset.svelte'
export { clearGlassPopupContext } from './core/glass-popup.svelte'

// controls
export { default as RangeSlider, type RangeSliderProps } from './controls/RangeSlider.svelte'
export { default as Switch, type SwitchProps } from './controls/Switch.svelte'
export { default as Checkbox, type CheckboxProps } from './controls/Checkbox.svelte'
export { createGlassCap, type GlassCapOptions } from './controls/glass-cap.svelte'
export { default as Icon, iconNames, iconShapes, type IconName, type IconProps } from './controls/Icon.svelte'

// buttons
export { default as GlassBadge, type GlassBadgeProps } from './components/GlassBadge.svelte'
export { default as GlassActionButton, type GlassActionButtonProps } from './components/GlassActionButton.svelte'
export type { GlassActionState, GlassActionSweep } from './components/glass-action-button'
export * from './components/glass-button-group'
export { default as GlassSlideToConfirm, type GlassSlideToConfirmProps } from './components/GlassSlideToConfirm.svelte'
export type { GlassSlideSize, GlassSlideState } from './components/glass-slide-to-confirm'

// overlays
export * from './components/glass-accordion'
export * from './components/glass-toast'
// (`export *` from the vendored sweep, above, carries these already; named here so the group lists what it ships.)
export { sweepPage, type SweepOptions, type SweepFrom, type SweepLook, type SweepWave } from './vendor/glass-sweep'

// fields
export { FIELD_OPTICS } from './components/field-optics'
export * from './components/glass-tabs'
export * from './components/glass-select'
export { default as GlassInput, INPUT_SHAKE, INPUT_ERROR, type GlassInputProps, type GlassInputSize } from './components/GlassInput.svelte'
export { default as GlassInputError, type GlassInputErrorProps } from './components/GlassInputError.svelte'
export { default as GlassSearch, SEARCH, SEARCH_QUICK, type GlassSearchProps, type GlassSearchLayer, type GlassSearchItem } from './components/GlassSearch.svelte'
export { default as GlassDateReel, DATE_REEL, type GlassDateReelProps, type GlassDateReelMode } from './components/GlassDateReel.svelte'

// adapters: the glass on controls, overlays, menus and fields you already have (your own markup,
// a bits-ui or shadcn-svelte component), as attachments.
export { glassSwitch, glassSlider, glassTrack, glassSegments, glassPressed, glassControlsReady, type GlassSwitchState } from './adapters/controls.svelte'
export { glassPane, glassSheet, glassToastList, glassSkip, GLASS_PANE, GLASS_TOAST, SONNER_TOAST } from './adapters/overlays.svelte'
export { provideGlassMenu, useGlassMenu, glassMenuAnchor, glassMenuContent, glassSubMenu, supportsWebGL2, type GlassMenuAdapter, type GlassMenuAdapterOptions } from './adapters/menu.svelte'
export { glassField, GLASS_FIELD, GLASS_FIELD_CSS } from './adapters/field.svelte'
export { keepFocusRing, GLASS_FOCUS_RING_CSS } from './adapters/focus-ring'
