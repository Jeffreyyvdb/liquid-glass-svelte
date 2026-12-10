// Port of upstream's `controls/glass/useGlassCanvas.ts` (see PORTING.md).

import { untrack } from 'svelte'
import type { Attachment } from 'svelte/attachments'

import type { GlassViewHandle, GlassViewSpec, GlassViewStats } from '../../vendor/controls/glass/runtime'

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
export function useGlassCanvas(spec: () => GlassViewSpec, repaintOn?: () => unknown) {
  let handle: GlassViewHandle | null = null

  const canvas: Attachment<HTMLCanvasElement> = (el) =>
    untrack(() => {
      let disposed = false
      // The renderer loads lazily: it is the control's own chunk, fetched when one is on the page.
      import('../../vendor/controls/glass/runtime')
        .then(({ getGlassRuntime }) => getGlassRuntime())
        .then((runtime) => runtime.createView(el, () => untrack(spec)))
        .then((view) => {
          if (disposed) view.dispose()
          else handle = view
        })
        .catch((error) => console.warn('Liquid glass renderer unavailable', error))
      return () => {
        disposed = true
        handle?.dispose()
        handle = null
      }
    })

  // Any change to what the spec or `repaintOn` reads (new props, theme, size) repaints once.
  $effect(() => {
    spec()
    repaintOn?.()
    handle?.invalidate()
  })

  const invalidate = () => handle?.invalidate()
  /** Running totals of GPU passes for this canvas (zero until the renderer is up). */
  const stats = (): GlassViewStats => handle?.stats() ?? { renders: 0, ms: 0 }
  return { canvas, invalidate, stats }
}
