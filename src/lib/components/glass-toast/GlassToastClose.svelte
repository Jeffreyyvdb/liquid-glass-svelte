<!-- A button that closes the toast, as plain text beside the action (Dismiss, Got it). Its `action` runs first; a Promise from it keeps the toast open until it settles. -->
<script lang="ts" module>
	import { ToastClose } from '@ui-sdk/svelte/toast';
	import type { ComponentProps } from 'svelte';

	export type GlassToastCloseProps = { class?: string } & ComponentProps<typeof ToastClose>;
</script>

<script lang="ts">
	import { BUTTON } from './glass-toast.svelte';

	const { class: className = '', ...rest }: GlassToastCloseProps = $props();
</script>

<ToastClose data-glass-pick="" class="{BUTTON} -mx-1.5 px-2.5 opacity-70 hover:opacity-100 {className}" {...rest} />
