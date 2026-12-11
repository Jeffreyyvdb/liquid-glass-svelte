<!-- One slide. What it shows is its children, held in the one face that shrinks and dims. The `children` snippet is handed the slide's state: its `index`, whether it is `active` (the current one) and `inView`. -->
<script lang="ts" module>
	import { CarouselItem } from '@ui-sdk/svelte/carousel';
	import type { ComponentProps } from 'svelte';

	export type GlassCarouselItemProps = {
		class?: string;
	} & ComponentProps<typeof CarouselItem>;
</script>

<script lang="ts">
	import { getSharedContext } from './context';

	const { children: content, class: className = '', ...rest }: GlassCarouselItemProps = $props();

	const shared = getSharedContext();
</script>

<CarouselItem data-glass-carousel-item="" class="{shared().vertical ? 'min-h-0' : 'min-w-0'} shrink-0 grow-0 basis-(--glass-carousel-slide) {className}" {...rest}>
	{#snippet children(state)}<div data-glass-carousel-face="" class="size-full">{@render content?.(state)}</div>{/snippet}
</CarouselItem>
