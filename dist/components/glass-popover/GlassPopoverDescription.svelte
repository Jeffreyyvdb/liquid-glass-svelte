<!-- Says what the popover is for (a `p`). -->
<script lang="ts" module>
	import { PopoverDescription } from '@ui-sdk/svelte/popover';
	import type { ComponentProps } from 'svelte';

	export type GlassPopoverDescriptionProps = { class?: string } & ComponentProps<typeof PopoverDescription>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassPopoverDescriptionProps = $props();
</script>

<PopoverDescription class="-mt-2 px-1 text-sm leading-relaxed opacity-70 {className}" {...rest} />
