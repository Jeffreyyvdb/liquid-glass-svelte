# AGENTS.md

A Svelte 5 port of Liquid Glass UI (React) on UI SDK. Read [PORTING.md](PORTING.md) before touching
`src/lib`: it holds the port rules and the map of upstream files to ports.

- Package manager: Bun. `bun run check` (svelte-check), `bun run test` (vitest), `bun run package`
  (svelte-package + publint into `dist/`), `bun run dev` (demo page with every component),
  `bun run probe` (builds the demo and checks in headless Chromium that the glass draws; needs a
  Chromium, see `scripts/probe.mjs`).
- A port is not done until it is on the demo page and `bun run probe` asserts on it.
- `dist/` is committed, because consumers install from GitHub without a build step. Run
  `bun run package` after any change under `src/lib` and commit `dist/` with it. CI fails when they
  differ (`bun run check:dist`).
- `src/lib/vendor/` is upstream's code verbatim. Never edit it by hand. `bun run vendor <commit>`
  refreshes it.
- Before using UI SDK, follow the `ui-sdk` skill if it's installed, and read
  `node_modules/@ui-sdk/svelte/docs/llms.txt`. To build a new component, also search
  `node_modules/@ui-sdk/svelte/docs/core.md` by heading, and read `rendering.md` next to it.
- Commits follow Conventional Commits.
