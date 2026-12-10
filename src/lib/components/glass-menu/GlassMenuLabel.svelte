<!-- The quiet heading of a group. -->
<script lang="ts" module>
	import { MenuGroupLabel } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuLabelProps = { class?: string } & ComponentProps<typeof MenuGroupLabel>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassMenuLabelProps = $props();
</script>

<MenuGroupLabel class="px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none {className}" {...rest} />
