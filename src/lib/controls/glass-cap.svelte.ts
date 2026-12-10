// Port of `useGlassCap`, which upstream's `controls/Checkbox.tsx` exports (see PORTING.md).

import { untrack } from 'svelte'

import { roundRect, scaleOptics } from '../vendor/controls/glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, type Spring } from '../vendor/controls/glass/physics'
import type { GlassTokens } from '../vendor/controls/glass/tokens'
import { useGlassCanvas } from './glass/glass-canvas.svelte'

// A 100-unit glass cap over a recessed box.
export const BOX = 100
const MARGIN = { x: 40, top: 40, bottom: 120 }
// The cap overhangs the box and bends it at rest too, so the glass always reads as glass.
const CAP = 1.2
const REST_BEND = 0.55

export type GlassCapOptions = {
  box: number
  radius: number
  on: boolean
  pressed: () => boolean
  swell: number
  /** Colour of the box while checked: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  drawMark: (ctx: CanvasRenderingContext2D, progress: number, cx: number, cy: number, box: number, tokens: GlassTokens) => void
}

/**
 * Shared by Checkbox and RadioGroup: a glass cap over a recessed box whose mark draws beneath it.
 * (Upstream takes the options and returns the `<canvas>`. Here the options are a function, read
 * fresh on every frame, and it returns `canvas`, an attachment for a `<canvas>`, and `style`, the
 * CSS that puts that canvas over the box. Call it in a component's script.)
 */
export function createGlassCap(options: () => GlassCapOptions) {
  const unit = $derived(options().box / BOX)
  const sim = { fill: { x: untrack(() => (options().on ? 1 : 0)), v: 0 } as Spring, press: { x: 0, v: 0 } as Spring }
  const size = $derived({ width: (BOX + MARGIN.x * 2) * unit, height: (BOX + MARGIN.top + MARGIN.bottom) * unit })

  const { canvas } = useGlassCanvas(
    () => ({
      ...size,
      unit,
      cursorLight: true,
      step(dt, reduced) {
        const { on, pressed } = options()
        const s = sim
        if (reduced) {
          s.fill = { x: on ? 1 : 0, v: 0 }
          s.press = { x: pressed() ? 1 : 0, v: 0 }
          return false
        }
        const a = stepSpring(s.fill, on ? 1 : 0, 18, 1, dt)
        const b = stepSpring(s.press, pressed() ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
        return a || b
      },
      draw(bg, _fg, tokens) {
        const { box, radius, swell, color, drawMark } = options()
        const s = sim
        const x = MARGIN.x * unit
        const y = MARGIN.top * unit
        const r = (radius / BOX) * box
        // Recessed box, accent fill, then the mark — all beneath the glass.
        roundRect(bg, x, y, box, box, r)
        bg.fillStyle = tokens.well
        bg.fill()
        const p = saturate(s.fill.x)
        if (p > 0) {
          bg.save()
          bg.globalAlpha = p
          roundRect(bg, x, y, box, box, r)
          bg.fillStyle = color ?? tokens.accent
          bg.fill()
          drawMark(bg, p, x + box / 2, y + box / 2, box, tokens)
          bg.restore()
        }
        const scaled = scaleOptics(sliderOptics, (BOX * CAP * swell) / 120)
        const o = { ...scaled, restRefraction: scaled.refraction * REST_BEND, cornerRadius: radius * CAP * swell }
        const lens = pressedLens(s.press.x, { w: BOX * CAP, h: BOX * CAP }, { w: BOX * CAP * swell, h: BOX * CAP * swell }, 0, o)
        lens.radius = radius * (lens.hy / (BOX / 2))
        return { ...lens, x: MARGIN.x + BOX / 2, y: MARGIN.top + BOX / 2, stretchX: 1, stretchY: 1, shiftX: 0 }
      },
    }),
    // Everything `step` and `draw` read: a new state, size or colour repaints once, as every React render does upstream.
    () => {
      const { box, radius, on, swell, color } = options()
      return [box, radius, on, swell, color]
    },
  )

  return {
    canvas,
    get style() {
      return `left: ${-MARGIN.x * unit}px; top: ${-MARGIN.top * unit}px; width: ${size.width}px; height: ${size.height}px`
    },
  }
}
