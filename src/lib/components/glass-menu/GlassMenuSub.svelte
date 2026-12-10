<!-- A submenu: a GlassMenuSubTrigger and a GlassMenuSubContent, inside a menu's content. -->
<script lang="ts" module>
	import { MenuSub } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuSubProps = ComponentProps<typeof MenuSub>;
</script>

<script lang="ts">
	let { open = $bindable(), ...props }: GlassMenuSubProps = $props();
</script>

<MenuSub bind:open {...props} />
