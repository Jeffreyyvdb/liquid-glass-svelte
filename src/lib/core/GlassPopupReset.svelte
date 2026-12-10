<!--
	Upstream's `<GlassPopupContext.Provider value={null}>` around a popup's content: a group or a
	menu of your own inside the popup is not this popup's anchor. Context follows where a snippet is
	rendered, so what is rendered inside this component sees no popup.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { clearGlassPopupContext } from './glass-popup.svelte';

	const { children }: { children?: Snippet } = $props();

	clearGlassPopupContext();
</script>

{@render children?.()}
