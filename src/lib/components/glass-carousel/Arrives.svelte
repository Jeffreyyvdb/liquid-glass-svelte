<!--
	Controls that arrive: the row under a carousel or the column beside a vertical one when you
	write what is in it, and in the ones the kit fills, the part that holds play and the dots.
	They are not there until they are first seen; then they come up from below (CAROUSEL.arrive),
	written on the engine's frame, so the glass is drawn where its host is. Where a play button
	stands right before the pill of dots, the two come as one body of glass and the button buds
	off the pill's end (its top, in a column) as a layer buds off GlassSearch's field. The bud is
	the pill's own glass: while the two arrive the pill holds a stand-in for the button, which its
	glass draws as a droplet (GlassCarouselIndicators), and the button waits unseen in its place
	(GlassCarouselPlay). When the droplet has come to rest the stand-in goes and the button shows,
	on one frame. With reduced motion, or without WebGL2, the controls only fade in.

	`steps` is the pair the kit fills in, previous and next: they arrive the same way, as one body
	that the first of them buds off. Neither is a body that could draw the other, so while they
	arrive a glass of their own stands over the second (Twin), with a stand-in for the first.
-->
<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import Twin from './Twin.svelte';
	import { setArrivalContext } from './context';
	import { bindArrival, bodyOf, placeDroplet, type ArrivalStage } from './glass-carousel';

	const { vertical = false, steps = false, children, ...rest }: { vertical?: boolean; steps?: boolean; children?: Snippet } & HTMLAttributes<HTMLDivElement> = $props();

	let column = $state.raw<HTMLDivElement | null>(null);
	const ref = {
		get current() {
			return column;
		}
	};
	let stage = $state<ArrivalStage>('merged');
	// Whether a play button stands right before the pill (or the steps are the two they should be): read from the page, whoever wrote them.
	let buds = $state(true);
	const budding = { current: true };
	// (Upstream reads it after every render. Nothing says when a snippet has rendered again, so it is read when the controls' elements change.)
	$effect(() => {
		const el = column;
		if (!el) return;
		const read = () => {
			const before = el.querySelector(bodyOf(false))?.previousElementSibling;
			budding.current = steps ? el.querySelectorAll('[data-glass-carousel-step]').length === 2 : !!before?.hasAttribute('data-glass-carousel-play');
			buds = budding.current;
		};
		read();
		const changed = new MutationObserver(read);
		changed.observe(el, { childList: true, subtree: true });
		return () => changed.disconnect();
	});
	// (They arrive once, whatever changes about the carousel afterwards.)
	const over = { current: false };
	$effect(() => {
		if (!column) return;
		return untrack(() => bindArrival(ref, over, budding, steps, (next) => (stage = next)));
	});
	// The stand-in is put exactly where the button is, and the glass is told as it comes and goes.
	$effect(() => {
		void [stage, buds, column];
		untrack(() => placeDroplet(ref, steps));
	});
	// What the glass that draws the droplet does with it: the pill's (through the context), or the steps' own (Twin).
	const droplet = $derived(buds && stage !== 'done' ? stage : 'none');
	setArrivalContext(() => (steps ? 'none' : droplet));
</script>

<div bind:this={column} data-glass-carousel-arriving={stage === 'done' ? undefined : ''} data-glass-carousel-buds={droplet === 'none' ? undefined : steps ? 'steps' : 'dots'} {...rest}>
	{@render children?.()}
	{#if steps && droplet !== 'none'}<Twin {vertical} {droplet} />{/if}
</div>
