<!--
	The row under the slides, as wide as the slide in the middle: play, the dots, and previous and
	next at its end. Where the controls need more than the slide's width (many dots under a narrow
	slide) the row is as wide as they are, as far out on one side of the slide as on the other.
	Beside a vertical carousel the controls are columns at the middle of its height: with nothing
	in it, play over the dots at the slides' start and up over down at their end. With children it
	is one such column, on the side you write it on: before the slides at their start, after them
	at their end.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	export type GlassCarouselControlsProps = {
		/** The controls, when you write them yourself. Left out: play (when the carousel has an `interval`), the dots, previous and next. */
		children?: Snippet;
		class?: string;
	} & HTMLAttributes<HTMLDivElement>;
</script>

<script lang="ts">
	import Arrives from './Arrives.svelte';
	import GlassCarouselIndicators from './GlassCarouselIndicators.svelte';
	import GlassCarouselNext from './GlassCarouselNext.svelte';
	import GlassCarouselPlay from './GlassCarouselPlay.svelte';
	import GlassCarouselPrevious from './GlassCarouselPrevious.svelte';
	import { getSharedContext } from './context';
	import { COLUMN } from './glass-carousel';

	const { children: content, class: className = '', ...rest }: GlassCarouselControlsProps = $props();

	const shared = getSharedContext();
	const rotates = $derived(shared().rotates);
	// (The row lies over the slides' frame as well, which reaches down past the space between them for the blur.)
	const row = $derived(
		`relative z-[1] mx-auto flex w-fit max-w-full min-w-[var(--glass-carousel-slide)] items-center gap-2 @max-[340px]:min-w-[min(100cqw,calc(var(--glass-carousel-slide)+16px))] @max-[340px]:gap-1 ${className}`
	);
</script>

<!-- (A column lies over the slides' frame, which reaches out to its sides for the blur and the glass.) -->
{#if shared().vertical && content}
	<Arrives vertical data-glass-carousel-controls="" class="{COLUMN} {className}" {...rest}>
		{@render content()}
	</Arrives>
{:else if shared().vertical}
	<Arrives vertical data-glass-carousel-controls="" class="{COLUMN} -order-1 {className}" {...rest}>
		{#if rotates}<GlassCarouselPlay />{/if}
		<GlassCarouselIndicators />
	</Arrives>
	<Arrives vertical steps data-glass-carousel-controls="" class="{COLUMN} {className}" {...rest}>
		<GlassCarouselPrevious />
		<GlassCarouselNext />
	</Arrives>
{:else if content}
	<Arrives data-glass-carousel-controls="" class={row} {...rest}>
		{@render content()}
	</Arrives>
{:else}
	<div data-glass-carousel-controls="" class={row} {...rest}>
		<Arrives class="flex shrink-0 items-center gap-2 @max-[340px]:gap-1">
			{#if rotates}<GlassCarouselPlay />{/if}
			<GlassCarouselIndicators />
		</Arrives>
		<Arrives steps class="relative ms-auto flex shrink-0 gap-2 @max-[340px]:gap-1">
			<GlassCarouselPrevious />
			<GlassCarouselNext />
		</Arrives>
	</div>
{/if}
