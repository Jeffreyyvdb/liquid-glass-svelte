# Porting notes

Upstream: `bilalgursen/liquid-glass`, `src/components/liquid-glass/`, at the commit in
`src/lib/vendor/COMMIT`. Upstream's own docs are at https://liquidglass.onemorethink.dev/llms.txt
(one page per component, `docs/<name>.md`).

## Rules

1. **The engine is not ported. It's copied.** Files with no React import live in `src/lib/vendor/`,
   byte for byte, refreshed only by `scripts/vendor.sh`. Never edit them. A fix goes upstream, or
   in the Svelte layer around them.
2. **Port the React layer, keep its logic.** In a `.tsx` file, every function, constant, CSS string
   and number that does not touch React is copied unchanged into the port. Only the React glue
   changes:
   - The body of a large `useEffect` (GlassLayer's, GlassLens's) is copied unchanged into a plain
     function (`buildGlass`, `buildLens`) that takes the canvas, the effect's dependencies and its
     refs, and returns the cleanup. The refs it reads stay `{ current }` objects, so the body stays
     upstream's, line for line, and a diff against a newer upstream applies to it as it is.
   - Around it, `useEffect` / `useLayoutEffect` becomes `$effect` with the same cleanup, and an
     effect's dependency list becomes `$derived` values the effect reads. Anything the effect
     calls goes in `untrack`, so only those values run it again.
   - What the glass does to an element (a canvas as its first child, `data-glass-host`) is an
     attachment (`{@attach glass(options)}`). Options given as a function are followed without
     building the glass again.
   - `useState` becomes `$state`, `useMemo` becomes `$derived`, a small `useRef` becomes a plain `let`.
   - `useSyncExternalStore` becomes `createSubscriber` from `svelte/reactivity`.
   - `createContext` / `useContext` becomes `setContext` / `getContext` with a `Symbol` key. The
     value is a getter (`{ get popup() }`, `() => over`): a prop above may change.
   - A hook (`useGlassPopup`) becomes a `create…` function that takes its options as a function
     and returns `{ current }`.
   - `children` becomes a `children` snippet.
   - `asChild` becomes UI SDK Svelte's `render` snippet: `{#snippet render({ props, state, children })}`.
     The caller spreads `props` on their own element and renders `children` inside it. The glass
     reaches that element through `props`: an attachment passed to a UI SDK part is in what it
     hands to `render`. So a component with `render` attaches `glass()` and does not render
     `<GlassLayer />`.
   - `<style href precedence>` becomes one `<style data-glass-css="<name>">` added to
     `document.head` once (`injectGlassCss`). For server rendering, `GlassStyles.svelte` writes the
     same styles with `<svelte:head>`, once, from the root layout.
   - `@ui-sdk/react/<x>` becomes `@ui-sdk/svelte/<x>`. Its props and parts follow the Svelte docs
     in `node_modules/@ui-sdk/svelte/docs/`, not React's.
3. **Same DOM, same data attributes, same classes.** The engine and the CSS strings find elements by
   `data-glass-*` attributes and Tailwind classes. A port that renders a different tree breaks the
   glass quietly.
4. **Same props, in Svelte's spelling.** `className` becomes `class`, and an `on<Event>` callback
   keeps its name. A prop list stays complete: a dropped prop is a missing feature. A prop type is
   `ComponentProps<typeof Part> & { … }`, never `Omit<ComponentProps<…>, …>`: UI SDK's props
   carry an index signature, and `Omit` over one turns every prop into `unknown`.
5. **Icons are snippets.** Upstream passes Hugeicons elements. Here an `icon` prop is a `Snippet`.
6. **A snippet cannot be read, so what upstream reads from its children is a prop.**
   - Text that upstream splits into letters (`GlassSwap`, `GlassPopupText`, `spellLabel`) is a
     string prop: `text` on those two, `label` on a button or a trigger. What is between the tags
     is rendered as it is.
   - Where upstream compares two React elements to see whether a button's face changed
     (`sameLook`), `GlassSwap` compares the snippet it is handed, and a `look` value beside it.
   - Where upstream clones each child to number it (`--glass-i` on a popup's items), the list
     element takes `{@attach glassQueue}`, which numbers its DOM children and keeps them numbered.
7. **`bun run probe` is the check.** A port is done when the probe draws it in a real browser: add
   it to the demo page and assert on it in `scripts/probe.mjs`. Assert on what the page says
   (`data-glass-ready`, an attribute, the order of events), not on frame times: WebGL in software
   draws a few frames a second.

## Map

| Upstream | Port | Status |
|---|---|---|
| `engine.ts`, `dom-snapshot.ts`, `glass-gather.ts`, `glass-sweep.ts`, `glass-wave-model.ts`, `glass-wave-renderer.ts`, `controls/glass/{draw,physics,refractionMap,runtime,tokens}.ts` | `vendor/` | verbatim |
| `glass-layer.tsx` | `core/glass-layer.svelte.ts` (`glass`, `bindGlass`, `lightGlass`, `followGlass`, `whenSettled`, `useGlassTempo`, `GLASS_CSS`), `core/GlassLayer.svelte`, `core/GlassStyles.svelte`, `core/GlassSwap.svelte`, `core/GlassReveal.svelte` | done (GlassReveal is not in the demo or the probe yet). One change: a button under an open dialog does not melt into the dialog's buttons (`core/covered.ts`, until the engine is refreshed past upstream's PR 161) |
| `glass-popup.tsx` | `core/glass-popup.svelte.ts` (`createGlassPopup`, the context), `core/GlassPopupSurface.svelte`, `core/GlassPopupAnchor.svelte`, `core/GlassPopupText.svelte`, `core/glass-queue.ts` | done (`stretch` and `morph` probed; `grow` waits for GlassMenu) |
| `glass-lens.tsx` | `core/glass-lens.svelte.ts` (`glassLens`, `bindGlassLens`) | done (the probe clicks an option; the drag waits for GlassTabs). Two changes: a see-through highlight's colour is read over the track, where upstream reads it opaque; and focus goes with the choice a drag makes, because UI SDK's tab stop has followed focus since the version upstream uses |
| `controls/shared.ts`, `controls/glass/useGlassCanvas.ts` | `controls/shared.svelte.ts`, `controls/glass/glass-canvas.svelte.ts` | done (the controls ran them first: `useGlassCanvas` takes a second argument, `repaintOn`, because nothing wakes a control when a value its `step` or `draw` reads changes, as a React render does) |
| `glass-button.tsx` | `components/GlassButton.svelte` | done |
| `glass-action-button.tsx` | `components/GlassActionButton.svelte` | done |
| `glass-tabs.tsx` | `components/glass-tabs/` | done (`highlightClassName` is `highlightClass`; the container has no `data-glass-host`, the lens is not a glass layer; the lens follows a key press without travelling, as upstream's does) |
| `glass-badge.tsx` | `components/GlassBadge.svelte` | done |
| `glass-slide-to-confirm.tsx` | `components/GlassSlideToConfirm.svelte` | done (its root never gets `data-glass-ready`: it draws only the thumb's lens, which `data-glass-moving` marks) |
| `glass-card.tsx` | `components/GlassCard.svelte` | done (a `div` the glass is attached to, so a part's `render` can hand it its props) |
| `controls/RangeSlider.tsx`, `controls/Switch.tsx`, `controls/Checkbox.tsx` (with its exported `useGlassCap`), `controls/Icon.tsx` | `controls/RangeSlider.svelte`, `controls/Switch.svelte`, `controls/Checkbox.svelte`, `controls/glass-cap.svelte.ts` (`createGlassCap`), `controls/Icon.svelte` | done (without WebGL2 they work and keep their place, but draw nothing: upstream has no CSS look for them either; the slider's drag is on its track, as upstream's, so `SliderControl` is not used) |
| `glass-select.tsx` | `components/glass-select/` | done (the closed list stays mounted, hidden: UI SDK Svelte does not unmount Select content) |
| `glass-button-group.tsx` | `components/glass-button-group/` | done (a group of groups says so with `groups`) |
| `glass-dropdown-menu.tsx` | `components/glass-dropdown-menu/` | done |
| `glass-popover.tsx` | `components/glass-popover/` | done |
| `glass-menu.tsx` | `components/glass-menu/` | done (`grow` probed; the trigger's `render` inside a GlassButtonGroup waits for that port) |
| `glass-search.tsx` | `components/GlassSearch.svelte` | done (its arrival keyframes are added to the page when it mounts, not by `GlassStyles` on the server) |
| `glass-input.tsx` | `components/GlassInput.svelte`, `GlassInputError.svelte`, `GlassInputErrorPill.svelte` | done (`inputClassName` is `inputClass`; the clear droplet and the shake are the same as upstream's) |
| `glass-dialog.tsx` | `components/glass-dialog/` | done (the dialog and the alert dialog; `GlassDialogFooter` counts its own elements) |
| `glass-accordion.tsx` | `components/glass-accordion/` (`glass-accordion.ts` holds every non-React line, `context.ts` the contexts, one `.svelte` file per part) | done (single and multiple, pills and tiles, probed by click and by key) |
| `glass-toast.tsx` | `components/glass-toast/` (`glass-toast.svelte.ts` holds every non-React line, `createFollow`, `createOneStand` and the `bindToast` body, `GlassToaster` renders `ToastHead` inside the region's own `render`, since there is no `createPortal`) | done (`toast()` raises each kind; announced, dismissed and left, probed) |
| `glass-date-reel.tsx` | `components/GlassDateReel.svelte`, `components/glass-date-reel/` (`reels.ts` holds upstream's model and loop, copied) | done (the page's language is read once mounted, so a server render and the first client render are English) |
| `glass-carousel.tsx` | `components/glass-carousel/` (`glass-carousel.ts` holds every non-React line: `CAROUSEL`, the stylesheet, `createBend`, and the bodies of the three effects as `bindSlides`, `bindArrival` and `placeDroplet`; `context.ts` the contexts; one `.svelte` file per part) | done, while upstream holds it back ("Soon" in its docs menu since 89df269): expect it to change. `contentClassName` is `contentClass`; `align` is always `center`; `page` and `playing` can be bound; a part's `render` replaces its GlassButton; Arrives reads whether a play button stands before the pill when its elements change, not after every render; `GlassStyles` writes its stylesheet on the server |
| `glass-sweep.ts` | `vendor/glass-sweep.ts`, re-exported (`sweepPage` and its types again under `// overlays`) | verbatim (upstream's docs show plain calls, so there is no Svelte helper; the demo runs `sweepPage` with `flushSync` from `svelte`) |
| `index.ts` | `index.ts` | follows the ports |
| (none: not upstream) | `core/page-behind.ts` | tells clear glass (`glass-layer`, `glass-popup`) that the page behind it changed while it stood still; upstream only takes a new picture when the glass itself moves or is drawn again, so a tab bar kept showing the route before (probe `adapters.mjs`) |
| (none: not upstream) | `adapters/` (`glassSwitch`, `glassSlider`, `glassTrack`, `glassSegments`, `glassPressed`, `glassPane`, `glassSheet`, `glassToastList`, `glassSkip`, `provideGlassMenu` and its attachments, `supportsWebGL2`, `glassField`, `keepFocusRing`) | the kit's glass on an app's own controls, from an app that wore it (demo `60-adapters`, probe `adapters.mjs`) |

## Checking a port against upstream

The ports of `glass-layer.tsx`, `glass-lens.tsx` and `glass-popup.tsx` hold upstream's lines
unchanged. This prints the upstream lines a port does not have, which should be React glue only:

```sh
curl -fsSL https://raw.githubusercontent.com/bilalgursen/liquid-glass/<commit>/src/components/liquid-glass/glass-popup.tsx \
  | grep -vxFf src/lib/core/glass-popup.svelte.ts
```

## UI SDK: what the glass relies on

Upstream targets `@ui-sdk/react@0.1.0-beta.13`. Checked in a browser against
`@ui-sdk/svelte@0.1.0-beta.24` (`scripts/probe.mjs` keeps checking the first four):

- Menu content carries `data-open` while open, and `data-closed` with `data-ending-style` while it closes.
- It stays mounted while an animation runs on any element inside it, so the popup's
  `data-glass-hold` child keeps it there until the glass is back in the control.
- It carries `data-side`, `--anchor-height` and `--anchor-width`, and is the direct parent of what
  it is given: no wrapper between it and the popup's canvas.
- The trigger carries `aria-haspopup` and `aria-expanded`, and opens on `pointerdown`, which the
  popup holds back until the press is let go.
- A part forwards an attachment (`{@attach …}`) to its element, through `render` too.

