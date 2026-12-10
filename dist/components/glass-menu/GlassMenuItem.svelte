<!-- An action. Pressing it runs `onSelect` and closes the menu. `destructive` paints it red. -->
<script lang="ts" module>
	import { MenuItem } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuItemProps = { class?: string } & ComponentProps<typeof MenuItem>;
</script>

<script lang="ts">
	import { ROW } from './shared';

	const { class: className = '', ...rest }: GlassMenuItemProps = $props();
</script>

<MenuItem class="{ROW} data-[destructive]:text-red-600 group-data-[glass-tone=dark]/glass:data-[destructive]:text-red-400 {className}" {...rest} />
