<!--
	The button whose glass becomes the menu. Round it for a single icon (`class="w-12 px-0"`, with
	an `aria-label`). With `render` (upstream's `asChild`), an item of a GlassButtonGroup inside the
	GlassMenu: the group's glass is the one that grows.
-->
<script lang="ts" module>
	import { MenuTrigger } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuTriggerProps = { class?: string } & ComponentProps<typeof MenuTrigger>;
</script>

<script lang="ts">
	import GlassPopupAnchor from '../../core/GlassPopupAnchor.svelte';
	import { getGlassPopupContext } from '../../core/glass-popup.svelte';

	const { children: content, render, class: className = '', ...rest }: GlassMenuTriggerProps = $props();

	const context = getGlassPopupContext();
</script>

{#if render || !context}
	<MenuTrigger {render} {...rest}>
		{#snippet children(state)}{@render content?.(state)}{/snippet}
	</MenuTrigger>
{:else}
	<MenuTrigger
		data-glass-host=""
		class="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-[15px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 {className}"
		{...rest}
	>
		{#snippet children(state)}
			<GlassPopupAnchor popup={context.popup} />
			<!-- One element: the label softens and goes as the glass leaves it, and is back as the glass lands. -->
			<span class="inline-flex items-center gap-[inherit]">{@render content?.(state)}</span>
		{/snippet}
	</MenuTrigger>
{/if}
