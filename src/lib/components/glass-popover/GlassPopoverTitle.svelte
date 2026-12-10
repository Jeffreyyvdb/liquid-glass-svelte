<!-- Names the popover (an `h2`). -->
<script lang="ts" module>
	import { PopoverTitle } from '@ui-sdk/svelte/popover';
	import type { ComponentProps } from 'svelte';

	export type GlassPopoverTitleProps = { class?: string } & ComponentProps<typeof PopoverTitle>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassPopoverTitleProps = $props();
</script>

<PopoverTitle class="px-1 text-base font-semibold tracking-tight {className}" {...rest} />
