<!-- The toast's title (a `div`); its `title` when it has no children. Put it in a column with the description. -->
<script lang="ts" module>
	import { ToastTitle } from '@ui-sdk/svelte/toast';
	import type { ComponentProps } from 'svelte';

	export type GlassToastTitleProps = { class?: string } & ComponentProps<typeof ToastTitle>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassToastTitleProps = $props();
</script>

<ToastTitle class="leading-snug font-semibold {className}" {...rest} />
