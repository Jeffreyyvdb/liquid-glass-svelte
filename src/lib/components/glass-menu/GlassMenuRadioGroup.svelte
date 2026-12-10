<!-- Radio items that share one value: `bind:value` / `defaultValue` / `onValueChange`. -->
<script lang="ts" module>
	import { MenuRadioGroup } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';

	export type GlassMenuRadioGroupProps = { class?: string } & ComponentProps<typeof MenuRadioGroup>;
</script>

<script lang="ts">
	let { class: className = '', value = $bindable(), ...rest }: GlassMenuRadioGroupProps = $props();
</script>

<MenuRadioGroup class="flex flex-col {className}" bind:value {...rest} />
