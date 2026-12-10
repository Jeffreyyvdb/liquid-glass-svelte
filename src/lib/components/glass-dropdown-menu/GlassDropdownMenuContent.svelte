<!-- The list, centred on its control unless `align` says otherwise. Its children are items and separators; they arrive one after another (with `over`, together). -->
<script lang="ts" module>
	import { MenuContent } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassDropdownMenuContentProps = { class?: string } & ComponentProps<typeof MenuContent>;
</script>

<script lang="ts">
	import GlassPopupSurface from '../../core/GlassPopupSurface.svelte';
	import { OVER_CENTER, OVER_EDGE, getGlassPopupContext } from '../../core/glass-popup.svelte';
	import { glassQueue } from '../../core/glass-queue';
	import { getOverContext } from './context';

	const { children: content, class: className = '', sideOffset, align = 'center', ...rest }: GlassDropdownMenuContentProps = $props();

	const context = getGlassPopupContext();
	const over = getOverContext();
	const centered = $derived(over() === 'center');
</script>

<MenuContent
	data-glass-popup=""
	data-glass-skip=""
	sideOffset={sideOffset ?? (over() ? 0 : 12)}
	{align}
	class="group/glass min-w-44 rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 {over() &&
	sideOffset === undefined
		? centered
			? OVER_CENTER
			: OVER_EDGE
		: ''} {className}"
	{...rest}
	{...centered ? { side: 'bottom' as const } : null}
>
	{#snippet children(state)}
		{#if context}<GlassPopupSurface popup={context.popup} />{/if}
		<!-- Each child's place in the queue (`--glass-i`) is written by `glassQueue`. -->
		<div data-glass-list="" class="flex flex-col" {@attach glassQueue}>
			{@render content?.(state)}
		</div>
	{/snippet}
</MenuContent>
