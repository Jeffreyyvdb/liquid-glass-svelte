<!-- One choice in a GlassMenuRadioGroup. -->
<script lang="ts" module>
	import { MenuRadioItem } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuRadioItemProps = { class?: string } & ComponentProps<typeof MenuRadioItem>;
</script>

<script lang="ts">
	import { MenuItemIndicator } from '@ui-sdk/svelte/menu';
	import { ROW } from './shared';

	const { children: content, class: className = '', ...rest }: GlassMenuRadioItemProps = $props();
</script>

<MenuRadioItem data-glass-item="" class="{ROW} {className}" {...rest}>
	{#snippet children(state)}
		{@render content?.(state)}
		<MenuItemIndicator class="ml-auto pl-4">
			<span aria-hidden="true" class="block size-2 rounded-full bg-current"></span>
		</MenuItemIndicator>
	{/snippet}
</MenuRadioItem>
