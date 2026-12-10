<!--
	Upstream's GlassSwap: what a button says or shows, changing as it does in every glass button.
	When it becomes something else, plain text comes in letter by letter, each letter out of a blur
	and the dark, and anything else (an icon) rises in as one piece out of a soft blur. Nothing
	plays for what was there from the start.

	A snippet cannot be read as React's children can, so plain text is `text`, and anything else is
	the `children` snippet: it counts as changed when another snippet is handed in, or when `look`
	(any value that stands for what the snippet shows) changes.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		/** Plain text: a change comes in letter by letter. */
		text?: string | number;
		/** With `children`: a value that stands for what they show. A change of it plays the change. */
		look?: unknown;
		children?: Snippet;
	};
	const { text, look, children }: Props = $props();

	// svelte-ignore state_referenced_locally
	let shown = { text, look, children, turn: 0 };
	// (Derived, as upstream derives it during render: the new look is on the screen in the same paint as the change.)
	const turn = $derived.by(() => {
		if (!Object.is(shown.text, text) || !Object.is(shown.look, look) || shown.children !== children)
			shown = { text, look, children, turn: shown.turn + 1 };
		return shown.turn;
	});
</script>

{#if text !== undefined}
	{#if turn === 0}
		{text}
	{:else}
		{#key turn}
			<span aria-hidden="true"
				>{#each Array.from(String(text)) as char, i (i)}<span data-glass-letter="" style:--glass-c={i}>{char}</span
					>{/each}</span
			>
		{/key}
		<span class="sr-only">{text}</span>
	{/if}
{:else if children}
	{#if turn === 0}
		{@render children()}
	{:else}
		{#key turn}
			<span data-glass-in="" style="display:inline-flex">{@render children()}</span>
		{/key}
	{/if}
{/if}
