<!-- Items that belong together, named by a GlassMenuLabel inside. -->
<script lang="ts" module>
	import { MenuGroup } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuGroupProps = { class?: string } & ComponentProps<typeof MenuGroup>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassMenuGroupProps = $props();
</script>

<MenuGroup class="flex flex-col {className}" {...rest} />
