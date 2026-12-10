<!-- The row that opens its submenu, on hover, a press or the arrow key. -->
<script lang="ts" module>
	import { MenuSubTrigger } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuSubTriggerProps = { class?: string } & ComponentProps<typeof MenuSubTrigger>;
</script>

<script lang="ts">
	import { ROW, icon } from './shared';

	const { children: content, class: className = '', ...rest }: GlassMenuSubTriggerProps = $props();
</script>

<MenuSubTrigger data-glass-item="" class="{ROW} data-[open]:bg-current/10 {className}" {...rest}>
	{#snippet children(state)}
		{@render content?.(state)}
		<svg {...icon} class="ml-auto opacity-50 rtl:-scale-x-100">
			<path d="M9 6l6 6-6 6" />
		</svg>
	{/snippet}
</MenuSubTrigger>
