<!--
	Names the dialog (an `h2`): what happened, in two lines at most. A whole sentence ends in its
	mark ("Empty the trash?"); a fragment does not ("Rename Board").
-->
<script lang="ts" module>
	import { DialogTitle } from '@ui-sdk/svelte/dialog';
	import type { ComponentProps } from 'svelte';

	export type GlassDialogTitleProps = { class?: string } & ComponentProps<typeof DialogTitle>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassDialogTitleProps = $props();
</script>

<DialogTitle class="text-[17px] leading-[22px] font-semibold text-pretty {className}" {...rest} />
