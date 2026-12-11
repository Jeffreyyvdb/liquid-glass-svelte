<!--
	The pill of dots, one for each slide: a tablist with one tab stop, arrows between the dots, Home
	and End for the ends. The pill is the glass of the buttons beside it, as a surface: it does not
	swell, and a dot pressed in it lights the glass around it. The dots take the glass's own tone.
-->
<script lang="ts" module>
	import { CarouselIndicatorGroup } from '@ui-sdk/svelte/carousel';
	import type { ComponentProps } from 'svelte';
	import type { GlassMaterial } from '../../core/glass-layer.svelte';

	export type GlassCarouselIndicatorsProps = {
		class?: string;
		/** The pill's glass: `clear` bends the page behind it, `tinted` takes its colour from your `bg-*` class (default `clear`). */
		material?: GlassMaterial;
		/** Clear glass: how much tint covers the page behind it (0–1). */
		tint?: number;
		/** How many slides there are, for the first paint on the server: the carousel knows only once it has measured them. */
		count?: number;
		/** Names a slide's dot for screen readers (default `Slide 1`, `Slide 2`…). */
		label?: (slide: number) => string;
	} & ComponentProps<typeof CarouselIndicatorGroup>;
</script>

<script lang="ts">
	import { CarouselIndicator } from '@ui-sdk/svelte/carousel';
	import type { Attachment } from 'svelte/attachments';
	import GlassLayer from '../../core/GlassLayer.svelte';
	import Glyph from './Glyph.svelte';
	import { getArrivalContext, getSharedContext } from './context';
	import { PAUSE, PILL, PLAY, rides } from './glass-carousel';

	const { class: className = '', material = 'clear', tint, count, label = (slide) => `Slide ${slide}`, ...rest }: GlassCarouselIndicatorsProps = $props();

	const shared = getSharedContext();
	const vertical = $derived(shared().vertical);
	const arrival = getArrivalContext();
	// A pill that stands up is still the glass of the 48 px buttons beside it: the same rim, bend
	// and shadow. Glass is shaded for its height unless told, so it is told its width (read from
	// the page: 32 px in a short carousel).
	let wide = $state(48);
	const measured: Attachment<HTMLElement> = (el) => {
		if (!vertical) return;
		const read = () => (wide = el.offsetWidth || 48);
		read();
		const sized = new ResizeObserver(read);
		sized.observe(el);
		return () => sized.disconnect();
	};
	// (In a vertical carousel the pill stands up: what was said of its width is said of its height.)
	const pill = $derived(
		vertical
			? 'w-12 flex-col py-3 [@container(max-height:420px)]:w-8 [@container(max-height:420px)]:py-2 [@container(max-height:340px)]:py-1.5'
			: 'h-12 px-3 @max-[420px]:h-8 @max-[420px]:px-2 @max-[340px]:px-1.5'
	);
	const dot = $derived(
		vertical
			? 'w-12 py-2 [@container(max-height:420px)]:w-8 [@container(max-height:420px)]:py-1.5 [@container(max-height:340px)]:py-1'
			: 'h-12 px-2 @max-[420px]:h-8 @max-[420px]:px-1.5 @max-[340px]:px-1'
	);
</script>

<CarouselIndicatorGroup
	data-glass-host=""
	aria-orientation={vertical ? 'vertical' : undefined}
	class="flex shrink-0 items-center rounded-full {pill} {material === 'clear' ? PILL : ''} {className}"
	{...rest}
	{@attach measured}
>
	{#snippet children(state)}
		<!-- The glass layer must be the host's first child. -->
		<GlassLayer {material} {tint} swell={false} droplet={arrival()} restHeight={vertical ? wide : undefined} />
		{#each Array.from({ length: state.pageCount ?? count ?? 0 }, (_, i) => i + 1) as slide (slide)}
			<CarouselIndicator
				page={slide}
				aria-label={label(slide)}
				data-glass-carousel-dot=""
				data-glass-item=""
				class="group/glass-carousel-dot grid shrink-0 cursor-pointer place-items-center rounded-full outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-inset {dot}"
			>
				<span aria-hidden="true" class="relative block overflow-hidden rounded-full bg-current/35 group-hover/glass-carousel-dot:bg-current/60 {vertical ? '' : 'h-2 @max-[420px]:h-1.5'}">
					<span data-glass-carousel-fill="" class="absolute inset-0 rounded-[inherit] bg-current"></span>
				</span>
			</CarouselIndicator>
		{/each}
		<!-- The play button's stand-in while the two arrive, put where the button is (the controls
			do). The pill's glass draws it as a droplet and says how big and how far out it is. -->
		{#if arrival() !== 'none'}
			<!-- (`data-glass-skip`: no glass pictures it. The button's own would bend this icon, which lies right behind it.) -->
			<span
				aria-hidden="true"
				data-glass-skip=""
				data-glass-drop={vertical ? 'above' : 'beside'}
				class="pointer-events-none absolute grid place-items-center rounded-full {vertical ? '[@container(max-height:420px)]:[&_svg]:size-3.5' : '@max-[420px]:[&_svg]:size-3.5'}"
				style="scale:var(--glass-drop-size, 1)"
			>
				<span class="grid place-items-center" style={rides()}>
					<span data-glass-carousel-bud-play=""><Glyph paths={PLAY} /></span>
					<span data-glass-carousel-bud-pause=""><Glyph paths={PAUSE} /></span>
				</span>
			</span>
		{/if}
	{/snippet}
</CarouselIndicatorGroup>
