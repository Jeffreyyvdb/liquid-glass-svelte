<!-- Upstream's GlassPopupSurface: the surface's share of the glass, the first child of the popup's content. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { GLASS_POPUP_CANVAS_STYLE, type GlassPopup } from './glass-popup.svelte';

	const { popup }: { popup: GlassPopup } = $props();

	let canvas = $state<HTMLCanvasElement>();
	let hold = $state<HTMLSpanElement>();
	let shadow = $state<HTMLSpanElement>();

	$effect(() => {
		const morph = popup;
		const parts = [canvas ?? null, hold ?? null, shadow ?? null] as const;
		return untrack(() => morph.setPanel(...parts));
	});
</script>

<canvas bind:this={canvas} aria-hidden="true" style={GLASS_POPUP_CANVAS_STYLE}></canvas>
<span bind:this={hold} aria-hidden="true" data-glass-hold=""></span>
<span bind:this={shadow} aria-hidden="true" data-glass-card-shadow=""></span>
