<!--
	The label: a button in a heading (an `h3`) that opens its item. A pill's carries a plus, and
	goes while its card is open; a tile's carries an arrow that turns over, and closes the tile too.
-->
<script lang="ts" module>
	import { AccordionTrigger } from '@ui-sdk/svelte/accordion';
	import type { ComponentProps } from 'svelte';

	export type GlassAccordionTriggerProps = { class?: string } & ComponentProps<typeof AccordionTrigger>;
</script>

<script lang="ts">
	import { AccordionHeader } from '@ui-sdk/svelte/accordion';
	import { getGlassContext } from './context';
	import { HEADING, LABEL, LABEL_QUICK } from './glass-accordion';

	const { children: content, class: className = '', ...rest }: GlassAccordionTriggerProps = $props();

	const glass = getGlassContext();
</script>

{#if glass()?.variant === 'tiles'}
	<AccordionHeader class="flex">
		<AccordionTrigger
			class="group/trigger flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-lg py-2.5 text-left text-base font-semibold outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] data-[disabled]:cursor-not-allowed data-[disabled]:no-underline data-[disabled]:opacity-40 {className}"
			{...rest}
		>
			{#snippet children(state)}
				{@render content?.(state)}
				<svg
					aria-hidden="true"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width={2}
					stroke-linecap="round"
					stroke-linejoin="round"
					class="pointer-events-none mt-1 size-4 shrink-0 opacity-60 transition-transform duration-200 group-aria-expanded/trigger:rotate-180 motion-reduce:transition-none"
				>
					<path d="m6 9 6 6 6-6" />
				</svg>
			{/snippet}
		</AccordionTrigger>
	</AccordionHeader>
{:else}
	<AccordionHeader data-glass-accordion-heading="" class={HEADING}>
		<AccordionTrigger class="{glass()?.quick ? LABEL_QUICK : LABEL} {className}" {...rest}>
			{#snippet children(state)}
				<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={1.5} stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none size-7 shrink-0">
					<circle cx="12" cy="12" r="10" />
					<path d="M8 12h8M12 8v8" />
				</svg>
				{@render content?.(state)}
			{/snippet}
		</AccordionTrigger>
	</AccordionHeader>
{/if}
