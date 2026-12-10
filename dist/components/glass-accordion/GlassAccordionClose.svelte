<!-- Closes the open card, and focus returns to its pill. -->
<script lang="ts">
	import GlassAccordionControl, { type GlassAccordionControlProps } from './GlassAccordionControl.svelte';
	import GlassAccordionIcon from './GlassAccordionIcon.svelte';
	import { getStepsContext } from './context';

	const { children: content, onclick, ...rest }: GlassAccordionControlProps = $props();

	const steps = getStepsContext();
</script>

<GlassAccordionControl
	aria-label="Close"
	shown={!!steps()?.open}
	onclick={(event, details) => {
		// (Safari does not focus a button it is pressed with: focus goes back to the pill from here.)
		(event.currentTarget as HTMLElement).focus({ preventScroll: true });
		steps()?.close();
		return onclick?.(event, details);
	}}
	{...rest}
>
	{#snippet children(state)}{#if content}{@render content(state)}{:else}<GlassAccordionIcon path="M18 6 6 18M6 6l12 12" />{/if}{/snippet}
</GlassAccordionControl>
