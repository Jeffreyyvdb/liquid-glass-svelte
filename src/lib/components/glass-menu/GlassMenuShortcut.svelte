<!-- The keys of an item's shortcut, at its end: `⌘S`. -->
<script lang="ts" module>
	import { MenuShortcut } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuShortcutProps = { class?: string } & ComponentProps<typeof MenuShortcut>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassMenuShortcutProps = $props();
</script>

<MenuShortcut class="ml-auto pl-6 text-[13px] font-normal tracking-wide opacity-50 {className}" {...rest} />
