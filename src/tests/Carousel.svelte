<script lang="ts">
	import { GlassCarousel, GlassCarouselControls, GlassCarouselIndicators, GlassCarouselItem, GlassCarouselPlay, GlassCarouselSlides, type GlassCarouselProps } from '#lib';

	const { own = false, bend = false, ...rest }: { own?: boolean; bend?: boolean } & GlassCarouselProps = $props();
</script>

<GlassCarousel aria-label="Slides" {...rest}>
	<GlassCarouselSlides {bend}>
		<GlassCarouselItem>One</GlassCarouselItem>
		<GlassCarouselItem>{#snippet children(state)}Two {state.active ? 'current' : 'beside'}{/snippet}</GlassCarouselItem>
		<GlassCarouselItem>Three</GlassCarouselItem>
	</GlassCarouselSlides>
	{#if own}
		<GlassCarouselControls class="justify-center">
			<GlassCarouselPlay labels={{ play: 'Turn', pause: 'Hold' }} />
			<GlassCarouselIndicators count={3} label={(slide) => `Picture ${slide}`} />
		</GlassCarouselControls>
	{:else}
		<GlassCarouselControls />
	{/if}
</GlassCarousel>
