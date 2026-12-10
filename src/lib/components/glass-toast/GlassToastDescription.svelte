<!-- More detail under the title (a `div`); the toast's `description` when it has no children. -->
<script lang="ts" module>
	import { ToastDescription } from '@ui-sdk/svelte/toast';
	import type { ComponentProps } from 'svelte';

	export type GlassToastDescriptionProps = { class?: string } & ComponentProps<typeof ToastDescription>;
</script>

<script lang="ts">
	const { class: className = '', ...rest }: GlassToastDescriptionProps = $props();
</script>

<ToastDescription class="leading-snug opacity-70 {className}" {...rest} />
