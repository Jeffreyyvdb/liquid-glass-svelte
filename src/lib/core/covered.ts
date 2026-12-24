// Buttons near each other melt into one body (COHESION in vendor/engine.ts), and the engine goes by
// where they are on screen alone. A button of the page that lies under an open dialog is where a
// button of the dialog is, too: it would bite a piece out of it. So a covered button does not melt.
//
// (Upstream's engine has its own rule for this since its PR 161. Drop this file when the vendored
// engine is refreshed past that.)

let modals: Element[] = []
let readAt: CSSNumberish | null = null

/** The open modals, read once a frame: every button on the page asks. */
function openModals(): Element[] {
  const now = document.timeline.currentTime
  if (now === null || now !== readAt) {
    modals = [...document.querySelectorAll('[aria-modal=true],dialog:modal')]
    readAt = now
  }
  return modals
}

/** Whether a modal lies over this element: one it is not in, and that comes after it in the page. */
export function isCovered(el: Element): boolean {
  return openModals().some((modal) => !modal.contains(el) && !!(el.compareDocumentPosition(modal) & Node.DOCUMENT_POSITION_FOLLOWING))
}
