<!--
	The kit's CSS in the page's head, for server rendering: put it once in the root layout. In the
	browser every glass component adds the same CSS by itself (and finds this one if it is there),
	so a page that is not rendered on the server does not need it.
-->
<script lang="ts">
	import { GLASS_CSS } from './glass-layer.svelte';
	import { GLASS_POPUP_CSS } from './glass-popup.svelte';
	import { CAROUSEL_CSS } from '../components/glass-carousel/glass-carousel';

	const sheets = [
		['liquid-glass', GLASS_CSS],
		['liquid-glass-popup', GLASS_POPUP_CSS],
		// (The carousel's: its neighbours are small and dim, and its controls unseen, from the server's paint on.)
		['liquid-glass-carousel', CAROUSEL_CSS]
	]
		.map(([name, css]) => `<style data-glass-css="${name}">${css}</style>`)
		.join('');
</script>

<svelte:head>
	{@html sheets}
</svelte:head>
