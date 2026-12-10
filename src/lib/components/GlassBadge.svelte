<!--
	GlassBadge — a small tinted glass drop with text flowing through it ("New ▪ New ▪ …"). The text
	is drawn beneath the glass, so the rim bends the letters as they pass; what sits behind the badge
	(a card corner) shows through, softly blurred.

	  <div class="relative">
	    <Card />
	    <GlassBadge class="absolute -top-2 -right-2" label="New" />
	  </div>

	The colour is the badge's own CSS: `bg-*` is the glass, `text-*` the flowing text, `dotColor` the
	square between repeats. A `tint` above 0.6 is a solid colour, below it clear glass whose rim
	mirrors the page around it. Hovering the badge's positioned parent speeds the flow up. With
	reduced motion the text stands still, centred. Without WebGL2 a CSS marquee runs instead.

	The text is a string, so it goes in `label`: upstream reads it from its children to draw it on
	the canvas, and a snippet cannot be read. Port of upstream's `glass-badge.tsx`.
-->
<script lang="ts" module>
	export type GlassBadgeProps = {
		/** The text: one short word. */
		label: string;
		/** Separator colour (CSS). Default: the text colour. */
		dotColor?: string;
		/** Loops per second at rest. */
		speed?: number;
		/** Opacity of the tint over the backdrop (0–1). */
		tint?: number;
		class?: string;
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { ensureGlassStyles } from '../core/glass-layer.svelte';
	import { buildBadge } from './glass-badge';

	const { label, dotColor, speed = 0.4, tint = 0.82, class: className = '' }: GlassBadgeProps = $props();

	let canvas = $state<HTMLCanvasElement>();

	// What the glass is built from (upstream's effect dependencies): a change to any of them builds it again.
	$effect(() => {
		const el = canvas;
		const build = { children: label, dotColor, speed, tint };
		if (!el) return;
		return untrack(() => {
			ensureGlassStyles();
			return buildBadge(el, build);
		});
	});
</script>

<span
	data-glass-host=""
	class="pointer-events-none inline-flex h-[22px] w-16 items-center overflow-visible rounded-full bg-[#3291FF] text-xs leading-none font-semibold tracking-[-0.01em] [:where(&)]:text-white {className}"
>
	<canvas bind:this={canvas} aria-hidden="true" style="position:absolute;max-width:none;pointer-events:none;width:0;height:0"></canvas>
	<span class="sr-only">{label}</span>
	<!-- CSS fallback until the glass draws (and without WebGL2). -->
	<span
		aria-hidden="true"
		data-glass-fallback=""
		class="flex w-full overflow-hidden rounded-full [mask-image:linear-gradient(to_right,transparent,#000_18%,#000_82%,transparent)] motion-reduce:hidden"
	>
		<span data-glass-marquee="" class="flex w-max shrink-0 items-center">
			{#each { length: 4 } as _, i (i)}
				<span class="flex items-center">
					<span class="px-1">{label}</span>
					<span class="size-1" style:background={dotColor ?? 'currentColor'}></span>
				</span>
			{/each}
		</span>
	</span>
	<span aria-hidden="true" data-glass-fallback="" class="hidden w-full text-center motion-reduce:block">
		{label}
	</span>
</span>
