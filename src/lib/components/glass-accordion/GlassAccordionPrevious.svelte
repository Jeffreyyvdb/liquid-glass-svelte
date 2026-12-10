<!-- Opens the item above the open one, without closing the card. Dimmed when there is none. -->
<script lang="ts">
	import GlassAccordionControl, { type GlassAccordionControlProps } from './GlassAccordionControl.svelte';
	import GlassAccordionIcon from './GlassAccordionIcon.svelte';
	import { getStepsContext } from './context';

	const { children: content, onclick, ...rest }: GlassAccordionControlProps = $props();

	const steps = getStepsContext();
	const to = $derived(steps()?.next(-1));
</script>

<GlassAccordionControl aria-label="Previous" shown={!!steps()?.open} disabled={!to} onclick={(event, details) => (steps()?.step(-1), onclick?.(event, details))} {...rest}>
	{#snippet children(state)}{#if content}{@render content(state)}{:else}<GlassAccordionIcon path="m18 15-6-6-6 6" />{/if}{/snippet}
</GlassAccordionControl>
