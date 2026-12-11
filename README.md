# liquid-glass-svelte

[Liquid Glass UI](https://liquidglass.onemorethink.dev) for Svelte 5. It ports
[bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass), whose components are written
for React, to Svelte 5 on [UI SDK](https://ui-sdk.dev). The WebGL2 engine that draws the glass is
plain TypeScript and is kept verbatim.

Every glass surface is drawn by one shared WebGL2 context behind the element's own DOM. Without
WebGL2, or before the first frame, each component keeps a plain CSS look. `prefers-reduced-motion`
stops the springs.

## Install

Not on npm. Install it from GitHub, pinned to a commit:

```sh
bun add github:Jeffreyyvdb/liquid-glass-svelte#<commit>
bun add @ui-sdk/core @ui-sdk/svelte   # peer dependencies, 0.1.0-beta.24 or newer
```

It needs Svelte 5.33 or newer and Tailwind CSS v4. Let Tailwind see the classes the components use:

```css
@import '@ui-sdk/core/layer.css';
@import 'tailwindcss';
@source "../node_modules/liquid-glass-svelte/dist";
/* The components' dark styles follow `.dark` or `data-theme="dark"` on an ancestor. */
@custom-variant dark (&:where(.dark, .dark *, [data-theme=dark], [data-theme=dark] *));
```

The components add the little CSS they need to the page by themselves. For a page rendered on the
server, put `<GlassStyles />` once in the root layout, so that CSS is in the HTML too.

## Use

```svelte
<script>
  import { GlassButton } from 'liquid-glass-svelte';
</script>

<GlassButton label="Get started" />
<GlassButton material="tinted" class="bg-blue-600 text-white" label="Save" />

<!-- The glass on your own element, a link here (upstream's `asChild`). -->
<GlassButton label="Read the docs">
  {#snippet render({ props, state, children })}
    <a {...props} href="/docs">{@render children?.(state)}</a>
  {/snippet}
</GlassButton>
```

A label given as `label` changes letter by letter when it changes. What you put between the tags
is rendered as it is.

To make an element of your own glass, attach it:

```svelte
<script>
  import { glass } from 'liquid-glass-svelte';
</script>

<a href="/start" class="relative rounded-full px-6 h-12" {@attach glass({ material: 'clear' })}>Get started</a>
```

Hand `glass` a function and it follows the values it reads without building the glass again:
`{@attach glass(() => ({ tint }))}`.

## The page behind the glass

Clear glass refracts a picture of the page. It takes a new one when the glass moves, when it is
drawn again, and when the part of the page it lies over changes: another route comes in under a tab
bar, a list loads, a row goes. Changes are gathered until the page has been still for a moment, and
not while it scrolls. Mark what should never be in the picture, or wake it, `data-glass-skip`.

## Glass on components you already have

The adapters put the kit's glass on controls, overlays, menus and fields an app already has:
plain elements, bits-ui or shadcn-svelte components. Each is an attachment, so the markup, keys,
ARIA and form values stay yours, and without WebGL2 the element keeps its own look.

- `glassSwitch`, `glassSlider`, `glassTrack`, `glassSegments` and `glassPressed` draw the kit's
  Switch, RangeSlider, a progress tube, GlassTabs' lens and a pressed toggle on your own controls.
- `glassPane`, `glassSheet` and `glassToastList` draw GlassDialog's pane on a dialog's content, a
  bottom sheet that follows its drag, and glass toasts in a toast list (Sonner's by default).
- `provideGlassMenu`, `glassMenuAnchor`, `glassMenuContent` and `glassSubMenu` draw a bits-ui
  DropdownMenu as GlassPopup glass, grown out of its trigger.
- `glassField` draws a text field as GlassInput's glass while it is near the viewport.
- `glassSlider(read, { playback: true })` is a seek bar: the thumb stands at the position it is given,
  so a playing song draws one frame per tick and nothing between.
- `data-glass-keep-shadow` on a glass host keeps the host's own CSS `box-shadow` (pair it with
  `optics: { shadow: 0 }`, so the glass casts none of its own).
- `keepFocusRing` gives a glass host back its Tailwind `ring-*` focus ring, which the glass's
  `box-shadow: none` would otherwise drop.

```svelte
<button role="switch" aria-checked={on} onclick={() => (on = !on)} {@attach glassSwitch(() => ({ checked: on, disabled: false }))}>
  <span class="knob"></span>
</button>
```

`src/routes/demos/60-adapters.svelte` shows each one.

## What is ported

Every upstream component:

- buttons: `GlassButton`, `GlassBadge`, `GlassActionButton`, `GlassButtonGroup`, `GlassSlideToConfirm`;
- fields: `GlassInput`, `GlassSearch`, `GlassTabs`, `GlassSelect`, `GlassDateReel`;
- surfaces: `GlassCard`, `GlassMenu`, `GlassPopover`, `GlassDialog`, `GlassDropdownMenu`, `GlassCarousel`
  (upstream holds the carousel back for more work, so expect it to change);
- overlays: `GlassAccordion`, `GlassToast`, `sweepPage`;
- controls: `RangeSlider`, `Switch`, `Checkbox`, `Icon`.

Under them are the building blocks: `glass`, `GlassLayer`, `GlassSwap`, `GlassReveal`,
`glassLens`, and `createGlassPopup` with `GlassPopupAnchor`, `GlassPopupSurface` and
`GlassPopupText`. [PORTING.md](PORTING.md) maps each upstream file to its port.

## What is where

- `src/lib/vendor/` is upstream's engine, verbatim, at the commit in `src/lib/vendor/COMMIT`.
  `bun run vendor <commit>` refreshes it.
- The rest of `src/lib` is the Svelte port. [PORTING.md](PORTING.md) lists each upstream file, its
  port and the rules the port follows.
- `src/routes` is a demo page with every component. `bun run dev` serves it.
- `bun run probe` builds the demo and drives headless Chromium over it: it fails unless the glass
  really draws, a menu opens and closes, and the CSS look stays without WebGL2. Screenshots go to
  `probe-out/`.

## License

MIT. The engine, the designs and the motion are Bilal Abdullah Gürşen's. The Svelte port is
Jeffrey van den Brink's. See [LICENSE](LICENSE).
