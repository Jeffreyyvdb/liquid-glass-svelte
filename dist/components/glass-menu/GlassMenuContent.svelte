<!-- The menu. `side` (default `bottom`) and `align` (default `start`) say where it lies against its button; it flips when there is no room. -->
<script lang="ts" module>
	import { MenuContent } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuContentProps = { class?: string } & ComponentProps<typeof MenuContent>;
</script>

<script lang="ts">
	import GlassPopupReset from '../../core/GlassPopupReset.svelte';
	import GlassPopupSurface from '../../core/GlassPopupSurface.svelte';
	import { getGlassPopupContext } from '../../core/glass-popup.svelte';
	import { SURFACE } from './shared';

	const { children: content, class: className = '', side = 'bottom', align = 'start', sideOffset = 8, ...rest }: GlassMenuContentProps = $props();

	const context = getGlassPopupContext();
</script>

<MenuContent data-glass-popup="" data-glass-skip="" {side} {align} {sideOffset} class="group/glass {SURFACE} {className}" {...rest}>
	{#snippet children(state)}
		{#if context}<GlassPopupSurface popup={context.popup} />{/if}
		<!-- A submenu inside is a surface of its own, not this menu's. -->
		<GlassPopupReset>
			<div data-glass-list="" class="flex flex-col">
				{@render content?.(state)}
			</div>
		</GlassPopupReset>
	{/snippet}
</MenuContent>
