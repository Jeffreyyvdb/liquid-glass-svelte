import type { GlassOptics } from '../core/glass-layer.svelte'

/**
 * The fields' glass, under yours, shared by GlassSearch and GlassInput so a field and a search field
 * side by side are one material: Button's glass with a frosted face that takes only a quarter of the
 * kit's light (inner shading, the reflection across the top, the caustic), a hairline of dark on its
 * very edge, and vivid colour through it. Inside that hairline its rim is a button's: no line of its
 * own, only the light. The rim keeps its light, which leans towards the pointer as it moves around
 * the field: that is why `light` stays as it is and only the face's shares are turned down. Its
 * shadow is Card's: as soft, as deep and as faint, whatever the field's own height (Card casts its
 * in CSS; here the glass casts it, so it follows the droplets too), and it begins right at the
 * field's edge. Exported for an app that dresses its own fields in the same glass.
 */
export const FIELD_OPTICS: GlassOptics = {
  outlineColor: '#000000',
  outlineAlpha: 0.13,
  outlineWidth: 0.85,
  inner: 0.25,
  reflection: 0.25,
  caustic: 0.25,
  rim: 0.75,
  mirror: 0.25,
  saturation: 2,
  shadow: 1.74,
  shadowSoftness: 4.17,
  shadowOffset: 1.82,
  shadowFlush: true
}
