<!--
	Upstream's `<GlassLayer />`: put it as the first child of a positioned element marked
	`data-glass-host`. The attachment `glass()` does both for you on an element of your own.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { GLASS_CANVAS_STYLE, bindGlass, ensureGlassStyles, type GlassLayerProps } from './glass-layer.svelte';

	const props: GlassLayerProps = $props();

	const layer = (canvas: HTMLCanvasElement) =>
		untrack(() => {
			ensureGlassStyles();
			bindGlass(canvas, () => props);
		});
</script>

<canvas {@attach layer} aria-hidden="true" style={GLASS_CANVAS_STYLE}></canvas>
