<!-- Shows the slide after (the one below, in a vertical carousel, where its arrow points down). At the last one it stays focusable and does nothing, unless the carousel loops. `children` replaces the icon. -->
<script lang="ts">
	import { CarouselNext } from '@ui-sdk/svelte/carousel';
	import type { GlassCarouselStepProps, Rendered } from './GlassCarouselPrevious.svelte';
	import GlassButton from '../GlassButton.svelte';
	import Chevron from './Chevron.svelte';
	import { getSharedContext } from './context';
	import { DISC, DISC_UPRIGHT } from './glass-carousel';

	const { children: content, render, class: className = '', material, tint, ...rest }: GlassCarouselStepProps = $props();

	const shared = getSharedContext();
</script>

{#snippet button({ props, state }: Rendered)}
	<GlassButton {...props} data-glass-carousel-step="" size="lg" {material} {tint} class="{shared().vertical ? DISC_UPRIGHT : DISC} {className}">
		{#if content}{@render content(state)}{:else}<Chevron vertical={shared().vertical} after={true} />{/if}
	</GlassButton>
{/snippet}

<CarouselNext aria-label="Next slide" {...rest} render={render ?? button} />
