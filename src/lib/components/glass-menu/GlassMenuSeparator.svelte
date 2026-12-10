<!-- A hairline between items. -->
<script lang="ts">
	import { MenuSeparator } from '@ui-sdk/svelte/menu';

	const { class: className = '' }: { class?: string } = $props();
</script>

<MenuSeparator class="mx-3.5 my-1 h-px shrink-0 bg-current/15 {className}" />
