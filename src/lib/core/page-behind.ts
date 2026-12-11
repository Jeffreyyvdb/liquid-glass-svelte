// What lies behind glass changes without the glass doing anything: an app goes to another page under
// a tab bar that stays where it is, a list arrives, a row is dropped. Clear glass refracts a picture
// of the page, and takes a new one when the glass itself moves, is resized or is drawn again. Glass
// that stays still would go on showing the page that was there before. So the page is watched, once
// for all the glass on it, and glass is told when something in the part it lies over has changed.
//
// (Not upstream's: in the React library a page picture only ever follows its glass.)

/** The page has come to rest this long (ms) before glass hears of it, and is never kept waiting longer than `most` while it goes on changing. */
const QUIET = { after: 60, most: 600 }
/** No glass hears of a change while the page scrolls, nor this long (ms) after: a virtual list changes its rows all the way, and the glass takes its picture where the scroll ends. */
const SCROLL_REST = 120

type Watcher = {
  /** The boxes the glass reads the page in, in viewport px: none while it is out of sight. */
  boxes: () => DOMRectReadOnly[]
  /** The glass's own elements (a popup has two): what is in them is never in the glass's picture. */
  hosts: () => Element[]
  changed: () => void
}

const watchers = new Set<Watcher>()
const changes = new Set<Element>()
let observer: MutationObserver | undefined
let timer = 0
let since = 0
let scrolledAt = -Infinity

/**
 * Whether a change here can be behind anything. An overlay put straight in the body (a menu, a
 * dialog, a toast) goes over the page, not behind it, and the body and root carry the theme, which
 * the glass follows by its colours.
 */
const isPage = (el: Element) => el !== document.body && el !== document.documentElement && !el.closest('head,[data-glass-skip]')

/** The box of a change: that of the element, or of the nearest one above it that has a box (`display: contents`, an emptied list). */
function boxOf(el: Element): DOMRectReadOnly {
  for (let at: Element | null = el; at; at = at.parentElement) {
    const box = at.getBoundingClientRect()
    if (box.width > 0 && box.height > 0) return box
  }
  return new DOMRect(0, 0, innerWidth, innerHeight)
}

/** The child of the body an element is in: the app, or an overlay the app put in the body. */
function branchOf(el: Element): Element {
  let at = el
  while (at.parentElement && at.parentElement !== document.body) at = at.parentElement
  return at
}

/** Whether a change in `el` can be behind this host: an overlay that comes after the host's own branch in the body lies over it (a player opened over the page). */
const behind = (el: Element, host: Element) => !(branchOf(host).compareDocumentPosition(branchOf(el)) & Node.DOCUMENT_POSITION_FOLLOWING)

const meets = (a: DOMRectReadOnly, b: DOMRectReadOnly) => a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom

function tell() {
  const now = performance.now()
  const rest = scrolledAt + SCROLL_REST - now
  if (rest > 0) {
    timer = window.setTimeout(tell, rest)
    return
  }
  timer = 0
  const seen = [...changes].filter((el) => el.isConnected).map((el) => ({ el, box: boxOf(el) }))
  changes.clear()
  if (!seen.length) return
  for (const watcher of [...watchers]) {
    const boxes = watcher.boxes()
    if (!boxes.length) continue
    const hosts = watcher.hosts()
    const mine = (el: Element) => hosts.some((host) => host.contains(el))
    if (seen.some(({ el, box }) => boxes.some((b) => meets(b, box)) && !mine(el) && hosts.some((host) => behind(el, host)))) watcher.changed()
  }
}

function note(node: EventTarget | null) {
  const el = node instanceof Element ? node : node instanceof Node ? node.parentElement : null
  if (!el || changes.has(el) || !isPage(el)) return false
  changes.add(el)
  return true
}

function wait() {
  if (!changes.size) return
  const now = performance.now()
  if (!timer) since = now
  clearTimeout(timer)
  timer = window.setTimeout(tell, Math.max(0, Math.min(QUIET.after, since + QUIET.most - now)))
}

const onMutations = (records: MutationRecord[]) => {
  for (const record of records) note(record.target)
  wait()
}
/** A change drawn out by CSS is over: a picture taken on the way holds it half done. */
const onMotionEnd = (e: Event) => {
  if (note(e.target)) wait()
}
const onScroll = () => {
  scrolledAt = performance.now()
}

/** Tells `watcher` when the page behind its glass has changed. Returns what stops it. Browser only. */
export function watchBehind(watcher: Watcher): () => void {
  watchers.add(watcher)
  if (!observer) {
    observer = new MutationObserver(onMutations)
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['class', 'hidden', 'src', 'data-state'],
    })
    document.addEventListener('transitionend', onMotionEnd, { capture: true })
    document.addEventListener('animationend', onMotionEnd, { capture: true })
    addEventListener('scroll', onScroll, { capture: true, passive: true })
  }
  return () => {
    watchers.delete(watcher)
    if (watchers.size) return
    observer?.disconnect()
    observer = undefined
    document.removeEventListener('transitionend', onMotionEnd, { capture: true })
    document.removeEventListener('animationend', onMotionEnd, { capture: true })
    removeEventListener('scroll', onScroll, { capture: true })
    clearTimeout(timer)
    timer = 0
    changes.clear()
  }
}
