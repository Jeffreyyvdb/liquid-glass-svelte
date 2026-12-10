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
   - `useEffect` / `useLayoutEffect` on a ref becomes an attachment (`{@attach}`) or `$effect`, with
     the same cleanup.
   - `useState` becomes `$state`, `useMemo` becomes `$derived`, `useRef` becomes a plain `let`.
   - `useSyncExternalStore` becomes `createSubscriber` from `svelte/reactivity`.
   - `createContext` / `useContext` becomes `setContext` / `getContext` with a typed key.
   - `children` becomes a `children` snippet. `asChild` becomes the `child` snippet pattern
     `@ui-sdk/svelte` uses (read its docs before writing one).
   - `<style href precedence>` becomes one `<style>` element added to `document.head` once, plus
     `<svelte:head>` for server rendering.
   - `@ui-sdk/react/<x>` becomes `@ui-sdk/svelte/<x>`. Its props and parts follow the Svelte docs
     in `node_modules/@ui-sdk/svelte/docs/`, not React's.
3. **Same DOM, same data attributes, same classes.** The engine and the CSS strings find elements by
   `data-glass-*` attributes and Tailwind classes. A port that renders a different tree breaks the
   glass quietly.
4. **Same props, in Svelte's spelling.** `className` becomes `class`, and an `on<Event>` callback
   keeps its name. A prop list stays complete: a dropped prop is a missing feature.
5. **Icons are snippets.** Upstream passes Hugeicons elements. Here an `icon` prop is a `Snippet`.

## Map

| Upstream | Port | Status |
|---|---|---|
| `engine.ts`, `dom-snapshot.ts`, `glass-gather.ts`, `glass-sweep.ts`, `glass-wave-model.ts`, `glass-wave-renderer.ts`, `controls/glass/{draw,physics,refractionMap,runtime,tokens}.ts` | `vendor/` | verbatim |
| `glass-layer.tsx` | `core/glass-layer.svelte.ts`, `core/GlassLayer.svelte`, `core/GlassSwap.svelte`, `core/GlassReveal.svelte` | todo |
| `glass-popup.tsx` | `core/glass-popup.svelte.ts`, `core/GlassPopupSurface.svelte`, `core/GlassPopupAnchor.svelte`, `core/GlassPopupText.svelte` | todo |
| `glass-lens.tsx` | `core/glass-lens.svelte.ts` | todo |
| `controls/shared.ts`, `controls/glass/useGlassCanvas.ts` | `controls/shared.svelte.ts`, `controls/glass/glass-canvas.svelte.ts` | todo |
| `glass-button.tsx` | `components/GlassButton.svelte` | todo |
| `glass-action-button.tsx` | `components/GlassActionButton.svelte` | todo |
| `glass-tabs.tsx` | `components/glass-tabs/` | todo |
| `glass-badge.tsx` | `components/GlassBadge.svelte` | todo |
| `glass-slide-to-confirm.tsx` | `components/GlassSlideToConfirm.svelte` | todo |
| `glass-card.tsx` | `components/GlassCard.svelte` | todo |
| `controls/RangeSlider.tsx`, `controls/Switch.tsx`, `controls/Checkbox.tsx`, `controls/Icon.tsx` | `controls/` | todo |
| `glass-select.tsx` | `components/glass-select/` | todo |
| `glass-button-group.tsx` | `components/glass-button-group/` | todo |
| `glass-dropdown-menu.tsx` | `components/glass-dropdown-menu/` | todo |
| `glass-popover.tsx` | `components/glass-popover/` | todo |
| `glass-menu.tsx` | `components/glass-menu/` | todo |
| `glass-search.tsx` | `components/GlassSearch.svelte` | todo |
| `glass-input.tsx` | `components/GlassInput.svelte` | todo |
| `glass-dialog.tsx` | `components/glass-dialog/` | todo |
| `glass-accordion.tsx` | `components/glass-accordion/` | todo |
| `glass-toast.tsx` | `components/glass-toast/` | todo |
| `glass-date-reel.tsx` | `components/GlassDateReel.svelte` | todo |
| `glass-sweep.ts` | `vendor/glass-sweep.ts`, re-exported | verbatim |
| `index.ts` | `index.ts` | todo |
