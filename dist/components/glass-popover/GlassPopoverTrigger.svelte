<!--
	The button that unfolds into the popover: Select's button, in Button's glass with its light and
	shadow. Plain text goes in `label`: it goes as the glass leaves, and its text comes back letter
	by letter (upstream's `spellLabel`), which a snippet's text cannot do.
-->
<script lang="ts" module>
	import { PopoverTrigger } from '@ui-sdk/svelte/popover';
	import type { ComponentProps } from 'svelte';

	export type GlassPopoverTriggerProps = {
		/** The trigger's label as plain text. */
		label?: string;
		class?: string;
	} & ComponentProps<typeof PopoverTrigger>;
</script>

<script lang="ts">
	import GlassPopupAnchor from '../../core/GlassPopupAnchor.svelte';
	import GlassPopupText from '../../core/GlassPopupText.svelte';
	import { getGlassPopupContext } from '../../core/glass-popup.svelte';

	const { children: content, label, class: className = '', ...rest }: GlassPopoverTriggerProps = $props();

	const context = getGlassPopupContext();
</script>

<PopoverTrigger
	data-glass-host=""
	class="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-[15px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 {className}"
	{...rest}
>
	{#snippet children(state)}
		{#if context}<GlassPopupAnchor popup={context.popup} />{/if}
		<!-- One element: the label goes as the glass leaves, and its text comes back letter by letter. -->
		<span class="inline-flex items-center gap-[inherit]">{#if label?.trim()}<GlassPopupText text={label} />{/if}{@render content?.(state)}</span>
	{/snippet}
</PopoverTrigger>
