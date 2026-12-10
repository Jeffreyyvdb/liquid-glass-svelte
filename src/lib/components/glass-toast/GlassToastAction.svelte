<!--
	The toast's action, like Undo: a soft pill in the toast's own tone, a link when the action has
	an `href`. Its label is the action's own unless you give it children. A Promise from its
	handler keeps the toast open and the button pending. A press lights the toast where it lands.
-->
<script lang="ts" module>
	import { ToastAction } from '@ui-sdk/svelte/toast';
	import type { ComponentProps } from 'svelte';

	export type GlassToastActionProps = { class?: string } & ComponentProps<typeof ToastAction>;
</script>

<script lang="ts">
	import { BUTTON } from './glass-toast.svelte';

	const { class: className = '', ...rest }: GlassToastActionProps = $props();
</script>

<ToastAction data-glass-pick="" class="{BUTTON} bg-current/10 hover:bg-current/15 {className}" {...rest} />
