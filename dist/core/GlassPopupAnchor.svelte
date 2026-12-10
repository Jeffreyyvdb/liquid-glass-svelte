<!-- Upstream's GlassPopupAnchor: the anchor's share of the glass, the first child of the control that opens the popup. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { ensureGlassStyles, injectGlassCss } from './glass-layer.svelte';
	import { GLASS_POPUP_CANVAS_STYLE, GLASS_POPUP_CSS, type GlassPopup } from './glass-popup.svelte';

	const { popup }: { popup: GlassPopup } = $props();

	let canvas = $state<HTMLCanvasElement>();

	$effect(() => {
		const morph = popup;
		const el = canvas ?? null;
		return untrack(() => {
			ensureGlassStyles();
			injectGlassCss('liquid-glass-popup', GLASS_POPUP_CSS);
			return morph.setTrigger(el);
		});
	});
</script>

<canvas bind:this={canvas} aria-hidden="true" style={GLASS_POPUP_CANVAS_STYLE}></canvas>
