<!-- Says what the title cannot (a `p`): short, in whole sentences, and only when it adds something. -->
<script lang="ts" module>
	import { DialogDescription } from '@ui-sdk/svelte/dialog';
	import type { ComponentProps } from 'svelte';

	export type GlassDialogDescriptionProps = { class?: string } & ComponentProps<typeof DialogDescription>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassDialogDescriptionProps = $props();
</script>

<DialogDescription class="-mt-2.5 text-[15px] leading-5 text-pretty opacity-70 {className}" {...rest} />
