<!--
	The window onto the slides, and the row inside it. It reads where the slides are while they
	move and writes each one's size and dimness from that (`bindSlides`, upstream's effect).

	At the window's two ends the slides go out of focus and fade away: a progressive blur in four
	layers under a mask (`fade={false}` cuts them off; an object says how wide an end is and how
	blurred at the very edge). `bend` puts thick glass on the two ends as well: a slide that passes
	under it is pushed towards the middle and its colours part. Without WebGL2 the ends only blur
	and fade.
-->
<script lang="ts" module>
	import { CarouselViewport } from '@ui-sdk/svelte/carousel';
	import type { ComponentProps } from 'svelte';
	import { CAROUSEL } from './glass-carousel';

	export type GlassCarouselSlidesProps = {
		/** The window onto the slides (its corners: `rounded-[20px]` by default). */
		class?: string;
		/** The row of slides inside it (the gap between two: `gap-4` by default). Upstream's `contentClassName`. */
		contentClass?: string;
		/**
		 * The slides go out of focus and fade away at the window's two ends (default true). `false`
		 * cuts them off. An object changes how wide an end is (`edge`, a CSS length: `cqw` is a share
		 * of the carousel's own width) and how blurred a slide is at the very edge (`blur`, px; 0: the
		 * ends only fade).
		 */
		fade?: boolean | { edge?: string; blur?: number };
		/**
		 * Thick glass on the window's two ends, which bends the slides that pass under it; the blur and
		 * the fade lie over it (default false). `true` is the kit's glass (`CAROUSEL.bend`); an object
		 * changes some of its numbers.
		 */
		bend?: boolean | Partial<typeof CAROUSEL.bend>;
	} & ComponentProps<typeof CarouselViewport>;
</script>

<script lang="ts">
	import { CarouselContent } from '@ui-sdk/svelte/carousel';
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { getSharedContext } from './context';
	import { ROOM, ROOM_UPRIGHT, bindSlides, fadeOf } from './glass-carousel';

	const { children: content, class: className = '', contentClass = '', fade = true, bend = false, ...rest }: GlassCarouselSlidesProps = $props();

	let viewportEl = $state.raw<HTMLElement | null>(null);
	let contentEl = $state.raw<HTMLElement | null>(null);
	let frameEl = $state.raw<HTMLElement | null>(null);
	let startEl = $state.raw<HTMLCanvasElement | null>(null);
	let endEl = $state.raw<HTMLCanvasElement | null>(null);
	// (UI SDK's parts are components: their elements are reached through an attachment.)
	const viewportAt: Attachment<HTMLElement> = (el) => {
		viewportEl = el;
		return () => (viewportEl = null);
	};
	const contentAt: Attachment<HTMLElement> = (el) => {
		contentEl = el;
		return () => (contentEl = null);
	};

	// The glass's numbers as they are now, read at every draw; a change of them draws again.
	const numbers = $derived(typeof bend === 'object' ? { ...CAROUSEL.bend, ...bend } : CAROUSEL.bend);
	const tuned = {
		get current() {
			return numbers;
		}
	};
	const redraw: { current: (() => void) | null } = { current: null };
	const written = $derived(JSON.stringify(numbers));
	$effect(() => {
		void written;
		untrack(() => redraw.current?.());
	});
	const bent = $derived(!!bend);
	// How wide an end is and how blurred at its very edge: the kit's, or what `fade` says in their place.
	const ends = $derived(fade && typeof fade === 'object' ? fade : null);
	const shared = getSharedContext();
	const vertical = $derived(shared().vertical);
	const controller = $derived(shared().controller);
	// (A vertical carousel's ends are a share of its height.)
	const edge = $derived(ends?.edge || (vertical ? CAROUSEL.edge.replace(/cqw/g, 'cqh') : CAROUSEL.edge));
	const blur = $derived(typeof ends?.blur === 'number' ? Math.max(0, ends.blur) : CAROUSEL.blur);

	$effect(() => {
		const [viewport, row, driver, glassy, upright] = [viewportEl, contentEl, controller, bent, vertical];
		if (!viewport || !row) return;
		return untrack(() =>
			bindSlides(
				{ viewportRef: { current: viewport }, contentRef: { current: row }, frameRef: { current: frameEl }, startRef: { current: startEl }, endRef: { current: endEl } },
				tuned,
				redraw,
				driver,
				glassy,
				upright
			)
		);
	});

	// (The blur is inside what the mask fades: the blurred picture fades with the slides, and no edge of it shows.
	// A blur spreads what it blurs: the frame is taller than the window, above and below, by the
	// room written under here, so the spread is not cut off along the slides' top and bottom. That room takes no pointer.)
	// With `bend` the window is cut where the glass begins once the glass has drawn, and the
	// glass's canvases lie over the ends, under the blur: the bent slides go out of focus and fade
	// as the plain ones do. A slide is taller under the glass, so the room above and below is as
	// much as the glass asks (--glass-carousel-pad, written with the glass). With the glass the
	// frame keeps that room whether the ends fade or not: the window then stands in the same place
	// in its frame, and the glass, which is placed against the frame, is where it belongs the
	// moment `fade` goes on or off. (In a vertical carousel that room is at the window's two sides.)
	const pad = $derived(bent ? 'var(--glass-carousel-pad, 1rem)' : '1rem');
	// Under a blur the room is also as much as the blur at the very edge spreads, two and a half
	// times its radius: with less, the blurred slide ends in a line where the frame does. The
	// room is taken out of the frame's margin, so it moves nothing, and the controls lie over it.
	const room = $derived(fade && blur > 0 ? `max(${pad}, ${Math.ceil(blur * 2.5)}px)` : pad);
	const roomy = $derived(!!fade || bent);
	const frameStyle = $derived(
		roomy
			? [
					fade ? `mask-image:${fadeOf(edge, vertical)};-webkit-mask-image:${fadeOf(edge, vertical)}` : '',
					vertical ? `margin-inline:calc(${room} * -1);padding-inline:${room}` : `margin-block:calc(${room} * -1);padding-block:${room}`
				]
					.filter(Boolean)
					.join(';')
			: undefined
	);
	const layers = Array.from({ length: CAROUSEL.layers }, (_, i) => i);
</script>

<!-- One end's blur: every layer shows in its own band, and blurs twice as much as the one inside it (upstream's Blur). -->
{#snippet haze(side: 'left' | 'right' | 'top' | 'bottom')}
	{@const upright = side === 'top' || side === 'bottom'}
	<div aria-hidden="true" class="pointer-events-none absolute {upright ? 'inset-x-0' : 'inset-y-0'} hidden select-none sm:block" style="{side}:0;{upright ? 'height' : 'width'}:{edge}">
		{#each layers as i (i)}
			{@const mask = `linear-gradient(to ${side}, transparent ${(i / CAROUSEL.layers) * 100}%, black ${((i + 1) / CAROUSEL.layers) * 100}%)`}
			{@const filter = `blur(${blur / 2 ** (CAROUSEL.layers - 1 - i)}px)`}
			<div class="absolute inset-0" style="mask-image:{mask};-webkit-mask-image:{mask};backdrop-filter:{filter};-webkit-backdrop-filter:{filter}"></div>
		{/each}
	</div>
{/snippet}

<div bind:this={frameEl} data-glass-carousel-frame="" class="relative min-w-0 {vertical ? 'h-full flex-1' : ''} {roomy ? 'pointer-events-none' : ''}" style={frameStyle}>
	<CarouselViewport
		data-glass-carousel-window={bent ? '' : undefined}
		class="pointer-events-auto relative min-w-0 cursor-grab rounded-[20px] [scrollbar-width:none] data-dragging:cursor-grabbing [&::-webkit-scrollbar]:hidden {vertical ? 'h-full' : ''} {className}"
		{...rest}
		{@attach viewportAt}
	>
		{#snippet children(state)}
			<CarouselContent class="flex gap-4 select-none {vertical ? `w-full flex-col ${ROOM_UPRIGHT}` : `w-max ${ROOM}`} {contentClass}" {@attach contentAt}>
				{@render content?.(state)}
			</CarouselContent>
		{/snippet}
	</CarouselViewport>
	{#if bent}
		<canvas bind:this={startEl} aria-hidden="true" data-glass-carousel-glass="" class="pointer-events-none absolute"></canvas>
		<canvas bind:this={endEl} aria-hidden="true" data-glass-carousel-glass="" class="pointer-events-none absolute"></canvas>
	{/if}
	{#if fade && blur > 0}
		{@render haze(vertical ? 'top' : 'left')}
		{@render haze(vertical ? 'bottom' : 'right')}
	{/if}
</div>
