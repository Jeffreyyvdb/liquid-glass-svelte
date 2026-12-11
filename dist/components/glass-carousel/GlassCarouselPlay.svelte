<!--
	Starts and stops the carousel turning by itself. Its icon changes as every glass button's does
	(GlassSwap). While the controls arrive, the pill of dots draws this button as its own droplet:
	it waits unseen where it is, hidden by a rule on the controls and not by a style of its own.
-->
<script lang="ts" module>
	import { CarouselPlayToggle } from '@ui-sdk/svelte/carousel';
	import type { ComponentProps } from 'svelte';
	import type { GlassMaterial } from '../../core/glass-layer.svelte';

	export type GlassCarouselPlayProps = {
		class?: string;
		/** The button's glass: `clear` bends the page behind it, `tinted` takes its colour from your `bg-*` class (default `clear`). */
		material?: GlassMaterial;
		/** Clear glass: how much tint covers the page behind it (0–1). */
		tint?: number;
		/** What the button is called while the carousel stands still and while it turns (default `Start slide rotation`, `Pause slide rotation`). */
		labels?: { play: string; pause: string };
	} & ComponentProps<typeof CarouselPlayToggle>;

	/** What a `render` snippet of the toggle is handed. */
	type Rendered = Parameters<NonNullable<ComponentProps<typeof CarouselPlayToggle>['render']>>[0];
</script>

<script lang="ts">
	import GlassButton from '../GlassButton.svelte';
	import Glyph from './Glyph.svelte';
	import { getSharedContext } from './context';
	import { DISC, DISC_UPRIGHT, OVER, PAUSE, PLAY } from './glass-carousel';

	const { render, class: className = '', material, tint, labels = { play: 'Start slide rotation', pause: 'Pause slide rotation' }, ...rest }: GlassCarouselPlayProps = $props();

	const shared = getSharedContext();
</script>

{#snippet play()}<Glyph paths={PLAY} />{/snippet}
{#snippet pause()}<Glyph paths={PAUSE} />{/snippet}

{#snippet button({ props, state }: Rendered)}
	<GlassButton
		{...props}
		data-glass-carousel-play=""
		size="lg"
		{material}
		{tint}
		aria-label={state.playing ? labels.pause : labels.play}
		class="{shared().vertical ? `${DISC_UPRIGHT} ${OVER}` : DISC} {className}"
		icon={state.playing ? pause : play}
	/>
{/snippet}

<CarouselPlayToggle {...rest} render={render ?? button} />
