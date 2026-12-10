<!-- A hairline between items. -->
<script lang="ts">
	import { MenuSeparator } from '@ui-sdk/svelte/menu';

	const { class: className = '', style }: { class?: string; style?: string } = $props();
</script>

<MenuSeparator data-glass-item="" {style} class="mx-3.5 my-1 h-px shrink-0 bg-current/15 {className}" />
