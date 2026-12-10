<!--
	Upstream's GlassReveal: an icon that opens into its word, and back. The button grows or shrinks
	to what it shows (the word is measured) and its far edge cuts the word; nothing slides.
	- `keep`: the icon stays where it is and the word comes in beside it, out of nothing.
	  `--glass-open: 1` on anything around it keeps the word shown whatever `shown` says.
	- Otherwise the word takes the icon's place: the two lie one over the other at the button's
	  leading edge and fade through each other.
	The icon is the `children` snippet. `word` is text, or a snippet.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { GLASS_REVEAL } from './glass-layer.svelte';

	type Props = { word: string | Snippet; shown: boolean; keep?: boolean; children?: Snippet };
	const { word, shown, keep = false, children }: Props = $props();

	let text = $state<HTMLSpanElement>();
	let mark = $state<HTMLSpanElement>();
	let wide = $state.raw<{ word: number; icon: number }>();

	$effect(() => {
		void keep;
		const a = text;
		const b = mark;
		if (!a) return;
		// (The style's width, not the box on screen: a pressed button is scaled.)
		const measure = () => {
			const word = parseFloat(getComputedStyle(a).width);
			const icon = b ? parseFloat(getComputedStyle(b).width) : 0;
			if (word > 0 && (icon > 0 || !b) && !(wide && wide.word === word && wide.icon === icon)) wide = { word, icon };
		};
		measure();
		const watch = new ResizeObserver(measure);
		watch.observe(a);
		if (b) watch.observe(b);
		return () => watch.disconnect();
	});

	// How open it is: 1 when shown, or when the page says so (`--glass-open`).
	const open = $derived(`max(var(--glass-open, 0), ${shown ? 1 : 0})`);
	// (Until it is measured, a word that is not shown takes no room: the button is its icon's size from the first paint.)
	const unseen = $derived(wide || shown ? '' : 'w-0');
	const fade = `col-start-1 row-start-1 transition-opacity ${GLASS_REVEAL}`;
</script>

{#snippet theWord()}
	{#if typeof word === 'string'}{word}{:else}{@render word()}{/if}
{/snippet}

{#if keep}
	<span class="inline-flex items-center">
		{@render children?.()}
		<!-- (Until the word is measured it is as wide as it is, or not there: right from the first paint.) -->
		<!-- (`interpolate-size: numeric-only`: once measured, the width goes from `auto` to a number. On a page that sets `interpolate-size: allow-keywords` that is a transition, from the whole word to none: a closed button opened and shut by itself as the page loaded.) -->
		<span
			aria-hidden={!shown}
			class="block overflow-hidden [interpolate-size:numeric-only] transition-[width,opacity] {GLASS_REVEAL}"
			style={wide ? `width:calc(${wide.word}px * ${open});opacity:${open}` : `max-width:calc(999px * ${open});opacity:${open}`}
		>
			<!-- (The space between the icon and the word is the word's own, so it opens with it: `--glass-gap`, else half an em.) -->
			<span bind:this={text} class="block w-max ps-[var(--glass-gap,0.5em)] whitespace-nowrap">
				{@render theWord()}
			</span>
		</span>
	</span>
{:else}
	<span
		class="relative grid items-center overflow-hidden [interpolate-size:numeric-only] transition-[width] {GLASS_REVEAL}"
		style:width={wide ? `${shown ? wide.word : wide.icon}px` : undefined}
	>
		<span aria-hidden={!shown} class="block {fade} {unseen}" style:opacity={shown ? 1 : 0}>
			<span bind:this={text} class="block w-max whitespace-nowrap">
				{@render theWord()}
			</span>
		</span>
		<span bind:this={mark} aria-hidden={shown} class="flex w-max items-center justify-self-start {fade}" style:opacity={shown ? 0 : 1}>
			{@render children?.()}
		</span>
	</span>
{/if}
