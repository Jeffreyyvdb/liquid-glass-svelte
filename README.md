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
@source "../node_modules/liquid-glass-svelte/dist";
```

## Use

```svelte
<script>
  import { GlassButton } from 'liquid-glass-svelte';
</script>

<GlassButton>Get started</GlassButton>
```

To make an element of your own glass, attach it:

```svelte
<script>
  import { glass } from 'liquid-glass-svelte';
</script>

<a href="/start" class="relative rounded-full px-6 h-12" {@attach glass({ material: 'clear' })}>Get started</a>
```

## What is where

- `src/lib/vendor/` is upstream's engine, verbatim, at the commit in `src/lib/vendor/COMMIT`.
  `bun run vendor <commit>` refreshes it.
- The rest of `src/lib` is the Svelte port. [PORTING.md](PORTING.md) lists each upstream file, its
  port and the rules the port follows.
- `src/routes` is a demo page with every component. `bun run dev` serves it.

## License

MIT. The engine, the designs and the motion are Bilal Abdullah Gürşen's. The Svelte port is
Jeffrey van den Brink's. See [LICENSE](LICENSE).
