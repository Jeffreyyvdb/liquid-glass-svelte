<!--
	What a header button shows: its word or its icon, changing as GlassReveal has it. `at` says
	when it shows the word: while the clear button is reached for (`reach`) or while it is not
	(`rest`). It reads that from the header (Reaching) and is not handed it: a button builds what
	it shows anew when that is given something else (GlassSwap), and a face built anew has
	nothing to change from.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import GlassReveal from '../../core/GlassReveal.svelte';
	import { getReachingContext } from './context';

	const { word, at, children }: { word: string; at: 'rest' | 'reach'; children: Snippet } = $props();

	const reaching = getReachingContext();
</script>

<GlassReveal {word} shown={reaching() === (at === 'reach')}>
	{@render children()}
</GlassReveal>
