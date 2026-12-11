<!-- Shows the slide before (the one above, in a vertical carousel, where its arrow points up). At the first one it stays focusable and does nothing, unless the carousel loops. `children` replaces the icon. -->
<script lang="ts" module>
	import { CarouselPrevious } from '@ui-sdk/svelte/carousel';
	import type { ComponentProps } from 'svelte';
	import type { GlassMaterial } from '../../core/glass-layer.svelte';

	/** Previous and next. */
	export type GlassCarouselStepProps = {
		class?: string;
		/** The button's glass: `clear` bends the page behind it, `tinted` takes its colour from your `bg-*` class (default `clear`). */
		material?: GlassMaterial;
		/** Clear glass: how much tint covers the page behind it (0–1). */
		tint?: number;
	} & ComponentProps<typeof CarouselPrevious>;

	/** What a `render` snippet of a step is handed. */
	export type Rendered = Parameters<NonNullable<ComponentProps<typeof CarouselPrevious>['render']>>[0];
</script>

<script lang="ts">
	import GlassButton from '../GlassButton.svelte';
	import Chevron from './Chevron.svelte';
	import { getSharedContext } from './context';
	import { DISC, DISC_UPRIGHT, OVER } from './glass-carousel';

	const { children: content, render, class: className = '', material, tint, ...rest }: GlassCarouselStepProps = $props();

	const shared = getSharedContext();
</script>

{#snippet button({ props, state }: Rendered)}
	<GlassButton {...props} data-glass-carousel-step="" size="lg" {material} {tint} class="{shared().vertical ? `${DISC_UPRIGHT} ${OVER}` : DISC} {className}">
		{#if content}{@render content(state)}{:else}<Chevron vertical={shared().vertical} after={false} />{/if}
	</GlassButton>
{/snippet}

<CarouselPrevious aria-label="Previous slide" {...rest} render={render ?? button} />
