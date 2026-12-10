<!--
	The control that opens the menu: a glass button of its own, or with `render` (upstream's
	`asChild`) your own element inside a GlassButtonGroup, which then carries the glass.
	Plain text goes in `label`: with `over` it leaves as the menu opens and comes back letter by
	letter (upstream's `spellLabel`), which a snippet's text cannot do.
-->
<script lang="ts" module>
	import { MenuTrigger } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassDropdownMenuTriggerProps = {
		/** The trigger's label as plain text. */
		label?: string;
		class?: string;
	} & ComponentProps<typeof MenuTrigger>;
</script>

<script lang="ts">
	import GlassPopupAnchor from '../../core/GlassPopupAnchor.svelte';
	import GlassPopupText from '../../core/GlassPopupText.svelte';
	import { getGlassPopupContext } from '../../core/glass-popup.svelte';
	import { getOverContext } from './context';

	const { children: content, label, render, class: className = '', ...rest }: GlassDropdownMenuTriggerProps = $props();

	const context = getGlassPopupContext();
	const over = getOverContext();
</script>

{#if render || !context}
	<MenuTrigger {render} {...rest}>
		{#snippet children(state)}{label}{@render content?.(state)}{/snippet}
	</MenuTrigger>
{:else}
	<MenuTrigger
		data-glass-host=""
		class="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-sm font-semibold whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 {className}"
		{...rest}
	>
		{#snippet children(state)}
			<GlassPopupAnchor popup={context.popup} />
			<!-- One element, so the label sways with the glass when the neck pulls and snaps. With `over` the label leaves, and its text comes back letter by letter. -->
			<span class="inline-flex items-center gap-[inherit]"
				>{#if label?.trim()}{#if over()}<GlassPopupText text={label} />{:else}{label}{/if}{/if}{@render content?.(state)}</span
			>
		{/snippet}
	</MenuTrigger>
{/if}
