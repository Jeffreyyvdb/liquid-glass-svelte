<!--
	GlassActionButton — a button for one async action, whose arrow is a separate glass droplet. Press
	it and the droplet melts into the body (the kit's one gooey effect) and stays merged while the
	action runs and after it succeeds:

	  idle      [ Deploy ]  ( → )      the arrow floats apart as a droplet
	  pending   [ Deploying     ◌ ]    merged; a spinner turns where the arrow was
	  success   [ Deployed      ✓ ]    still merged; a check draws itself in, and the glass swells

	  <GlassActionButton material="tinted" class="bg-neutral-900 text-white" label="Deploy"
	    pendingLabel="Deploying" successLabel="Deployed" onAction={deploy} />   // return the promise

	If the action throws, the droplet splits off again, `errorLabel` takes the label's place until
	the next press and `onActionError` is called. `resetAfter` (ms) splits it off again after a
	success; change `resetKey` to do it yourself. `sweep` turns the whole page on a success.

	A label that is plain text changes letter by letter; any other label rises in as one piece.
	Text can only be read as a string, so the idle label that changes goes in `label` and the
	other labels are a string or a snippet; what is between the tags is the idle label rendered as
	it is. Port of upstream's `glass-action-button.tsx`.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { GlassMaterial } from '../core/glass-layer.svelte';
	import type { GlassActionSweep } from './glass-action-button';

	type Face = string | Snippet;

	export type GlassActionButtonProps = {
		/** The idle label as plain text, and the button's accessible name. A snippet between the tags is the same, rendered as it is. */
		label?: string;
		/** Runs on press. Return a promise to stay pending until it settles. */
		onAction: () => unknown;
		/** Called when `onAction` throws or rejects; the button returns to idle. */
		onActionError?: (error: unknown) => void;
		/** Label while `onAction` runs. Default: the idle label. */
		pendingLabel?: string | Snippet;
		/** Label after `onAction` succeeds. Default: the idle label. */
		successLabel?: string | Snippet;
		/** Replaces the idle label after a failure, until the next press: say what went wrong and that a press tries again. Default: the idle label. */
		errorLabel?: string | Snippet;
		/** Milliseconds after a success before the droplet splits off again. 0 (default) stays merged. */
		resetAfter?: number;
		/** Change it to return to idle: the droplet splits off again, and a running action's result is dropped. */
		resetKey?: unknown;
		/** The droplet's idle icon. Default: an arrow. */
		icon?: Snippet;
		/**
		 * Turn the page on a success: the page leans in towards the button while the action runs (a
		 * second and a half at the least, `SWEEP.gather`), then a band of colour crosses the screen and
		 * the success lands behind it, with whatever `change` did to the page. `true` is the band alone.
		 * Where no sweep can play (reduced motion, no WebGL, no view transitions) the button behaves as
		 * it does without it, and `change` is still called. One per app, not one per button.
		 */
		sweep?: boolean | GlassActionSweep;
		material?: GlassMaterial;
		size?: 'sm' | 'md' | 'lg';
		/** Clear glass: how much tint covers the backdrop (0–1). */
		tint?: number;
		children?: Snippet;
		class?: string;
	} & Omit<HTMLButtonAttributes, 'children' | 'class' | 'onclick'>;
</script>

<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import GlassLayer from '../core/GlassLayer.svelte';
	import { injectGlassCss } from '../core/glass-layer.svelte';
	import { sweepFrom, sweepPage } from '../vendor/glass-sweep';
	import {
		BEND,
		CHECK,
		LABEL_MASK,
		LETTERS_CSS,
		LETTER,
		MERGED_SHIFT,
		RISE,
		SUCCESS_WAIT,
		ease,
		fallback,
		sizes,
		svg,
		type GlassActionState
	} from './glass-action-button';

	const {
		children: content,
		label,
		onAction,
		onActionError,
		pendingLabel,
		successLabel,
		errorLabel,
		resetAfter = 0,
		resetKey,
		icon,
		sweep = false,
		material = 'clear',
		size = 'md',
		tint,
		disabled = false,
		class: className = '',
		type = 'button',
		...rest
	}: GlassActionButtonProps = $props();

	const s = $derived(sizes[size]);
	let phase = $state<GlassActionState>('idle');
	// The last action failed: the idle label gives way to `errorLabel` until the next press.
	let failed = $state(false);
	// Swaps animate only after the first press, never on page load.
	let touched = $state(false);
	let labelWidth = $state<number>();
	// Counts the successes: each one makes the glass swell once (GlassLayer's `pulse`).
	let landed = $state(0);
	let sizer = $state<HTMLSpanElement>();
	let alive = false;

	const idle = $derived<Face | undefined>(label ?? content);
	const face = $derived<Face | undefined>(phase === 'pending' ? (pendingLabel ?? idle) : phase === 'success' ? (successLabel ?? idle) : failed ? (errorLabel ?? idle) : idle);

	// The kit's letters sheet, once per page (the same keyframes are in the glass's own).
	$effect(() => untrack(() => injectGlassCss('liquid-glass-letters', LETTERS_CSS)));

	// The label's width springs to fit the new text (the sizer holds it, unclipped).
	$effect(() => {
		const el = sizer;
		if (!el) return;
		const ro = new ResizeObserver(() => (labelWidth = el.offsetWidth));
		ro.observe(el);
		return () => ro.disconnect();
	});

	$effect(() => {
		alive = true;
		return () => {
			alive = false;
		};
	});

	$effect(() => {
		if (phase !== 'success' || !resetAfter) return;
		const id = setTimeout(() => (phase = 'idle'), resetAfter);
		return () => clearTimeout(id);
	});

	// A new `resetKey` returns to idle from wherever the button is. The action that was
	// running is not cancelled, but its result no longer reaches the button.
	let runId = 0;
	let lastKey = untrack(() => resetKey);
	$effect(() => {
		const key = resetKey;
		if (Object.is(lastKey, key)) return;
		lastKey = key;
		runId++;
		untrack(() => {
			phase = 'idle';
			failed = false;
		});
	});

	const run = (host: HTMLButtonElement) => {
		if (phase !== 'idle' || disabled) return;
		const id = ++runId;
		const current = () => alive && id === runId;
		touched = true;
		failed = false;
		phase = 'pending';
		// (An action that throws at once fails as one whose promise rejects does.)
		const work = new Promise<unknown>((done) => done(onAction()));
		const land = () => {
			if (!current()) return;
			phase = 'success';
			landed++;
		};
		const fail = (error: unknown) => {
			if (current()) {
				phase = 'idle';
				failed = true;
			}
			onActionError?.(error);
		};
		const turn = sweep === true ? {} : sweep || null;
		if (!turn) return void work.then(land, fail);
		// The page turns on the success: it lands inside the sweep's change, with the caller's own,
		// so that it is behind the band and not ahead of it. The updates are flushed there and then:
		// the new page has to be there when the change returns.
		const change = () => {
			let turned: unknown;
			flushSync(() => {
				land();
				turned = turn.change?.();
			});
			return turned;
		};
		// A failed action lets the page go by itself (`sweepPage` does that); the button is told here.
		// Clear glass shows the page, so the ring crosses it as it crosses the page: kept clear of the
		// ring, as a filled button is, it would be a hole of the page's colour in the band.
		const from = sweepFrom(host, turn.from);
		if (material === 'clear') from.under = null;
		if (sweepPage({ ...from, colors: turn.colors, tune: turn.tune, work, change })) work.catch(fail);
		else work.then(change, fail);
	};

	// Plain text changes letter by letter: each letter is its own element, in a queue.
	// How long the success swell holds: the label's own entrance (the check's, if longer), then the wait.
	const entrance = $derived(!touched ? 0 : typeof face === 'string' ? LETTER.duration + LETTER.gap * Math.max(0, Array.from(face).length - 1) : RISE);
	const swollen = $derived(Math.max(entrance, touched ? CHECK : 0) + SUCCESS_WAIT);
	const swap = $derived(touched ? '' : undefined);
	const announced = $derived(phase === 'pending' ? pendingLabel : phase === 'success' ? successLabel : failed ? errorLabel : undefined);
</script>

{#snippet text(of: Face | undefined)}
	{#if typeof of === 'string'}{of}{:else if of}{@render of()}{/if}
{/snippet}

{#snippet arrow()}
	<svg {...svg} stroke-width="2"><path d="M4 12h14" /><path d="m11 5 7 7-7 7" /></svg>
{/snippet}
{#snippet spinner()}
	<svg {...svg} stroke-width="2.5" data-glass-spin=""><path d="M21 12a9 9 0 1 1-6.22-8.56" /></svg>
{/snippet}
{#snippet check()}
	<svg {...svg} stroke-width="2.5"><path data-glass-draw="" d="M4.5 12.75l6 6 9-13.5" /></svg>
{/snippet}

<button
	{type}
	data-glass-host=""
	data-glass-tempo="quick"
	data-state={phase}
	aria-busy={phase === 'pending'}
	aria-disabled={phase !== 'idle' ? true : undefined}
	{disabled}
	onclick={(event) => run(event.currentTarget)}
	style="padding-right:{s.merged}px"
	class="inline-flex shrink-0 cursor-pointer items-center rounded-full font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-default {s.host} {fallback[material]} {className}"
	{...rest}
>
	<GlassLayer {material} {tint} droplet={phase === 'idle' ? 'apart' : 'merged'} pulse={landed} pulseHold={swollen} />
	<!-- The label's box is 16px larger than the text on every side and fades out over its outer
          8px: a letter's blur has room, and is never cut off at a hard edge. -->
	<span
		aria-hidden="true"
		class="relative -m-4 box-content inline-flex overflow-hidden p-4 transition-[width] {ease}"
		style="{labelWidth === undefined ? '' : `width:${labelWidth}px;`}{LABEL_MASK};{BEND}"
	>
		<span bind:this={sizer} class="invisible absolute">{@render text(face)}</span>
		{#if typeof face === 'string'}
			{#key phase}
				<span
					>{#each Array.from(face) as char, i (i)}<span data-glass-letter={swap} style:--glass-c={i}>{char}</span>{/each}</span
				>
			{/key}
		{:else}
			{#key phase}
				<span data-glass-in={swap}>{@render text(face)}</span>
			{/key}
		{/if}
	</span>
	<span aria-hidden="true" class="shrink-0 transition-[width] {ease}" style="width:{phase === 'idle' ? s.apart - s.merged : 0}px"></span>
	<!-- Divider for the plain CSS look; hidden once the glass draws the droplet itself. -->
	{#if phase === 'idle'}
		<span aria-hidden="true" data-glass-fallback="" class="pointer-events-none absolute inset-y-2 w-px bg-current opacity-20" style="right:{s.cap}px"></span>
	{/if}
	<span
		aria-hidden="true"
		data-glass-drop=""
		class="pointer-events-none absolute top-0 right-0 flex items-center justify-center transition-[translate] [&_svg]:shrink-0 {ease} {s.drop}"
		style="{BEND}{phase === 'idle' ? '' : `;translate:${-MERGED_SHIFT}px`}"
	>
		{#key phase}
			<span class="flex" data-glass-in={swap}>
				{#if phase === 'pending'}{@render spinner()}{:else if phase === 'success'}{@render check()}{:else if icon}{@render icon()}{:else}{@render arrow()}{/if}
			</span>
		{/key}
	</span>
	<span class="sr-only">{@render text(idle)}</span>
	<span role="status" class="sr-only">{@render text(announced)}</span>
</button>
