<!-- An action. Pressing it runs `onSelect` and closes the menu. `destructive` paints it red. -->
<script lang="ts" module>
	import { MenuItem } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassDropdownMenuItemProps = { class?: string } & ComponentProps<typeof MenuItem>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassDropdownMenuItemProps = $props();
</script>

<MenuItem
	class="relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-current/10 data-[destructive]:text-red-600 group-data-[glass-tone=dark]/glass:data-[destructive]:text-red-400 [&_svg]:size-4 [&_svg]:shrink-0 {className}"
	{...rest}
/>
