<!--
	The message of a GlassInput that failed its check, as a pill under the field. Put it right
	after the GlassInput inside UI SDK's Field: it takes no room of its own (the pill floats over
	what is below, as a tooltip does), and the Field decides when it shows.

	  <GlassInputError match="valueMissing">Enter your email.</GlassInputError>

	Port of GlassInputError in upstream's `glass-input.tsx`. The message is the snippet between
	the tags. The pill's motion is `GlassInputErrorPill.svelte` (upstream's ErrorPill).
-->
<script lang="ts" module>
	import type { FieldErrorProps } from '@ui-sdk/svelte/field';
	import type { Snippet } from 'svelte';

	export type GlassInputErrorProps = {
		/** The message. Write it in the page's language. */
		children: Snippet;
		/** When it shows, as UI SDK's FieldError takes it: a validity flag (`'valueMissing'`, `'typeMismatch'`…), `true` for an error of your own (with the Field's `invalid`), or left out for any problem. */
		match?: FieldErrorProps['match'];
		/** How long the pill stays before it goes up and out, in ms; `0` keeps it while the value is wrong. The message stays for screen readers either way. Default 2000. */
		hideAfter?: number;
		/** Called with `true` as a pill comes in and `false` as the last one starts to go, on the same frame: the pill takes no room, so this is how what is below it makes room (a button under the field moves down). */
		onShownChange?: (shown: boolean) => void;
		/** On the pill: its colours, say. */
		class?: string;
	};

	type Pill = { key: number; content: Snippet; leaving: boolean };
</script>

<script lang="ts">
	import { FieldError } from '@ui-sdk/svelte/field';
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { INPUT_ERROR } from './GlassInput.svelte';
	import GlassInputErrorPill from './GlassInputErrorPill.svelte';

	const { children, match, hideAfter = INPUT_ERROR.hideAfter, onShownChange, class: className = '' }: GlassInputErrorProps = $props();

	// The Field's own error, out of sight: it is what describes the input to a screen reader. The
	// pill is a picture of it that comes and goes on its own time (it can go before the error does).
	let carrier = $state.raw<HTMLElement | null>(null);
	const carry: Attachment<HTMLElement> = (el) => {
		carrier = el;
		return () => {
			carrier = null;
		};
	};
	let anchor = $state<HTMLDivElement>();
	let pills = $state.raw<Pill[]>([]);
	let count = 0;

	// Every pill showing goes, and, with `next`, a new one comes in its place.
	let born = -Infinity;
	const replace = (next?: Snippet) => {
		if (next !== undefined) born = performance.now();
		pills = [...pills.map((p) => (p.leaving ? p : { ...p, leaving: true })), ...(next !== undefined ? [{ key: ++count, content: next, leaving: false }] : [])];
	};

	// A failed submit (the field's `invalid`) brings the pill in at once, on the same frame as the
	// field's shake, when this message is the one for what is wrong (`match`, read off the input's
	// own validity); also when the pill showed already, or had gone.
	$effect(() => {
		const control = anchor?.closest('[data-slot="field"]')?.querySelector<HTMLInputElement>('input, textarea, select');
		if (!control) return;
		const failed = () => {
			const m = match;
			const mine = m === undefined ? !control.validity.valid : typeof m === 'string' ? control.validity[m] : false;
			// (One submit can send `invalid` twice: the browser's check and the Field's own.)
			if (mine && performance.now() - born > 100) replace(children);
		};
		control.addEventListener('invalid', failed);
		return () => control.removeEventListener('invalid', failed);
	});

	// The Field showing the error brings the pill in too (an error of your own, `invalid` on the
	// Field), unless a submit just did; the Field letting it go (the value is right) takes it away.
	$effect(() => {
		const present = carrier;
		untrack(() => {
			if (!present) return replace();
			if (performance.now() - born > 150) replace(children);
		});
	});

	// The newest pill goes `hideAfter` ms after it came.
	const newest = $derived([...pills].reverse().find((p) => !p.leaving));
	$effect(() => {
		const pill = newest;
		const after = hideAfter;
		if (!pill || !after) return;
		const id = setTimeout(() => (pills = pills.map((p) => (p.key === pill.key ? { ...p, leaving: true } : p))), after);
		return () => clearTimeout(id);
	});

	// Whether a pill is showing (one that is not on its way out), told as it changes, before paint.
	const shown = $derived(pills.some((p) => !p.leaving));
	let told = false;
	$effect(() => {
		const now = shown;
		untrack(() => {
			if (now === told) return;
			told = now;
			onShownChange?.(now);
		});
	});
</script>

<div bind:this={anchor} class="relative h-0">
	<FieldError {match}>
		{#snippet render({ props, state, children: message })}
			<div {...props} class="sr-only" {@attach carry}>{@render message?.(state)}</div>
		{/snippet}
		{@render children()}
	</FieldError>
	<!-- One cell: a pill that leaves and the one that takes its place lie one over the other. -->
	<div aria-hidden="true" class="pointer-events-none absolute inset-x-0 top-1 z-10 grid justify-items-center">
		{#each pills as p (p.key)}
			<GlassInputErrorPill content={p.content} leaving={p.leaving} class={className} onGone={() => (pills = pills.filter((q) => q.key !== p.key))} />
		{/each}
	</div>
</div>
