<!--
	GlassCarousel — a row of slides you browse by dragging, flicking, a trackpad swipe, the arrow
	keys, or the controls under it. The current slide sits in the middle; its neighbours stay in
	view at the sides, smaller and dimmer the further they are. Under the row: a pill of dots whose
	current one is a bar, and round glass buttons, the kit's own GlassButton, for previous and next
	(and for play and pause, when the carousel turns by itself: then the bar fills as the slide's
	time runs).

	  <GlassCarousel aria-label="New in the shop">
	    <GlassCarouselSlides>
	      <GlassCarouselItem>…</GlassCarouselItem>
	      <GlassCarouselItem>…</GlassCarouselItem>
	    </GlassCarouselSlides>
	    <GlassCarouselControls />
	  </GlassCarousel>

	A slide is as wide as `slideSize` says (`min(72cqw, 308px)` unless you say: `cqw` is a share of
	the carousel's own width), and what it shows is its children's business. GlassCarouselControls
	with nothing in it is the row described above; write its children yourself (GlassCarouselPlay,
	GlassCarouselIndicators, GlassCarouselPrevious, GlassCarouselNext) to leave some out or to order
	them differently. `interval` (ms) adds the play button to that row; `defaultPlaying` starts it
	turning. `page` and `playing` can be bound.

	`orientation="vertical"` turns all of it: a column of slides, `height` tall (`32rem` unless you
	say), where `slideSize` is a slide's height (`min(60cqh, 308px)`) and the controls stand in two
	columns beside the slides.

	UI SDK's carousel moves the slides (native scrolling and snapping, the drag, the keyboard, the
	loop, rotation and its pauses, ARIA); this kit reads where they are and writes each one's size
	and dimness, and draws the glass. A slide is always centred: `align` is `center` whatever you
	pass. Port of upstream's `glass-carousel.tsx`, which upstream holds back ("Soon" in its docs
	menu) while it is worked on: it is ported as it stands at the vendored commit and may change
	with a later sync. `glass-carousel.ts` beside this file holds every non-React line.
-->
<script lang="ts" module>
	import { Carousel } from '@ui-sdk/svelte/carousel';
	import type { ComponentProps } from 'svelte';

	export type GlassCarouselProps = {
		class?: string;
		/**
		 * A slide's width, as a CSS length (default `min(72cqw, 308px)`; `cqw` is a share of the
		 * carousel's width). In a vertical carousel it is a slide's height (default `min(60cqh, 308px)`;
		 * `cqh` is a share of the carousel's height).
		 */
		slideSize?: string;
		/** How tall a vertical carousel is, as a CSS length (default `32rem`; `100%` fills what it is in). A horizontal one is as tall as its slides. */
		height?: string;
	} & ComponentProps<typeof Carousel>;
</script>

<script lang="ts">
	import { createCarouselController } from '@ui-sdk/svelte/carousel';
	import { injectGlassCss } from '../../core/glass-layer.svelte';
	import { setSharedContext } from './context';
	import { CAROUSEL_CSS } from './glass-carousel';

	let {
		children: content,
		class: className = '',
		orientation = 'horizontal',
		slideSize,
		height = '32rem',
		controller: given,
		style,
		page = $bindable(),
		playing = $bindable(),
		interval,
		defaultPlaying,
		...rest
	}: GlassCarouselProps = $props();

	injectGlassCss('liquid-glass-carousel', CAROUSEL_CSS);

	// (A controller of its own unless you bring one: a tap on a neighbour goes through it.)
	const own = createCarouselController();
	const vertical = $derived(orientation === 'vertical');
	const shared = $derived({ controller: given ?? own, rotates: interval !== undefined || playing !== undefined || !!defaultPlaying, vertical });
	setSharedContext(() => shared);

	// A vertical one is a row: the column of slides, and the controls beside it. Its height is
	// said (a column has none of its own), which is also what `cqh` is a share of.
	const look = $derived(
		[vertical ? `height:${height}` : '', style, `--glass-carousel-slide:${slideSize ?? (vertical ? 'min(60cqh, 308px)' : 'min(72cqw, 308px)')}`].filter(Boolean).join(';')
	);
</script>

<Carousel
	data-glass-carousel=""
	bind:page
	bind:playing
	{orientation}
	{interval}
	{defaultPlaying}
	controller={shared.controller}
	class={vertical ? `flex w-full min-w-0 gap-4 [container-type:size] ${className}` : `@container grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-4 ${className}`}
	style={look}
	{...rest}
	align="center"
>
	{#snippet children(state)}{@render content?.(state)}{/snippet}
</Carousel>
