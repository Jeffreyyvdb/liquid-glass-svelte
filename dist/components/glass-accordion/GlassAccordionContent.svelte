<!--
	The content. It leaves the page while closed; `keepMounted` keeps it, hidden, and
	`hiddenUntilFound` lets find in page open it (both can be set on the accordion for all).
	A card takes focus as it opens.
-->
<script lang="ts" module>
	import { AccordionPanel } from '@ui-sdk/svelte/accordion';
	import type { ComponentProps } from 'svelte';

	export type GlassAccordionContentProps = { class?: string } & ComponentProps<typeof AccordionPanel>;
</script>

<script lang="ts">
	import { getGlassContext } from './context';
	import { ANSWER, CARD, CARD_QUICK, CONTENT, CONTENT_QUICK } from './glass-accordion';

	const { children: content, class: className = '', ...rest }: GlassAccordionContentProps = $props();

	const glass = getGlassContext();
</script>

{#if glass()?.variant === 'tiles'}
	<!-- (It stays to be seen until the spring has closed it: 0.7 s covers the bounce, 0.4 s when quick.) -->
	<AccordionPanel
		data-glass-accordion-panel=""
		class="group/panel overflow-hidden transition-[visibility] {glass()?.quick
			? 'duration-400'
			: 'duration-700'} data-[closed]:not-[[hidden=until-found]]:invisible motion-reduce:transition-none"
		{...rest}
	>
		{#snippet children(state)}
			<div class="pb-2.5 text-base leading-relaxed text-current/70 {ANSWER} {className}">{@render content?.(state)}</div>
		{/snippet}
	</AccordionPanel>
{:else}
	<AccordionPanel data-glass-accordion-panel="" tabindex={-1} class={glass()?.quick ? CARD_QUICK : CARD} {...rest}>
		{#snippet children(state)}
			<div class="{glass()?.quick ? CONTENT_QUICK : CONTENT} {className}">{@render content?.(state)}</div>
		{/snippet}
	</AccordionPanel>
{/if}
