<!-- An option that is on or off: `bind:checked` / `defaultChecked` / `onCheckedChange`. The menu stays open unless `closeOnSelect`. -->
<script lang="ts" module>
	import { MenuCheckboxItem } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuCheckboxItemProps = { class?: string } & ComponentProps<typeof MenuCheckboxItem>;
</script>

<script lang="ts">
	import { MenuItemIndicator } from '@ui-sdk/svelte/menu';
	import { ROW, icon } from './shared';

	let { children: content, class: className = '', checked = $bindable(), ...rest }: GlassMenuCheckboxItemProps = $props();
</script>

<MenuCheckboxItem data-glass-item="" class="{ROW} {className}" bind:checked {...rest}>
	{#snippet children(state)}
		{@render content?.(state)}
		<MenuItemIndicator class="ml-auto pl-4">
			<svg {...icon} stroke-width="2.4">
				<path d="M5 12.5l4.5 4.5L19 7.5" />
			</svg>
		</MenuItemIndicator>
	{/snippet}
</MenuCheckboxItem>
