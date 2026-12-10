<!-- The submenu: a card of the same glass beside its row. It fades in where it lies, and out again. -->
<script lang="ts" module>
	import { MenuSubContent } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuSubContentProps = { class?: string } & ComponentProps<typeof MenuSubContent>;
</script>

<script lang="ts">
	import GlassCard from '../GlassCard.svelte';
	import { SURFACE_CARD } from '../../core/glass-popup.svelte';
	import { SURFACE } from './shared';

	const { children: content, class: className = '', sideOffset = 14, alignOffset = -6, ...rest }: GlassMenuSubContentProps = $props();

	const tone = 'data-[glass-tone=dark]:[&_[data-destructive]]:text-red-400';
</script>

<!-- Measured from the row, which lies 6px inside its menu: 8px clear of the menu's edge, the first rows level. -->
<MenuSubContent data-glass-skip="" {sideOffset} {alignOffset} {...rest}>
	<!-- (Never a scroll box: the glass is drawn a little past the card's own box.) The glass of the menu it lies beside, not a card's own. -->
	{#snippet render({ props, state, children })}
		<GlassCard
			{...SURFACE_CARD}
			{...props}
			class="{SURFACE} overflow-visible! origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-[ending-style]:duration-100 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:scale-100! {tone} {className}"
		>
			{@render children?.(state)}
		</GlassCard>
	{/snippet}
	{#snippet children(state)}<div class="flex flex-col">{@render content?.(state)}</div>{/snippet}
</MenuSubContent>
