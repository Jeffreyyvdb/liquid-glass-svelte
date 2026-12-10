<!--
	GlassSlideToConfirm — a slide-to-confirm track whose thumb is a liquid glass lens. Drag the thumb
	to the end to run one deliberate action; let go early and it springs back:

	  <GlassSlideToConfirm label="Slide to send $240" pendingLabel="Sending" successLabel="Sent" onConfirm={send} />

	The thumb rests as frosted white glass; the label is dim and a band of light keeps crossing it.
	Dragged, the thumb is clear glass that bends the fill and the label it passes and stretches
	with its speed. The end confirms as the thumb reaches it, finger still down. Pending, the track
	draws in to a ring around the thumb and a spinner takes the chevron's place; on a success the
	glass takes the fill's colour and the chevron's stroke bends into a check.

	Keyboard: the arrow keys move the thumb in tenths, End confirms, Home returns, and holding Space
	or Enter glides it to the end. Colour the fill with `fillClass`. Without WebGL2 or with reduced
	motion the thumb is a plain white disc that follows the finger.

	The instruction is the slider's name and is drawn by the glass, so it is a string: `label`
	(upstream's children). Port of upstream's `glass-slide-to-confirm.tsx`.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { GlassSlideSize } from './glass-slide-to-confirm';

	export type GlassSlideToConfirmProps = {
		/** The instruction, written in the track and used as the slider's name: "Slide to send $240". */
		label: string;
		/** Runs once the thumb reaches the end. Return a promise to stay pending until it settles. */
		onConfirm: () => unknown;
		/** Called when `onConfirm` throws or rejects; the thumb springs back to the start. */
		onConfirmError?: (error: unknown) => void;
		/** Written beside the spinner while `onConfirm` runs. */
		pendingLabel?: string;
		/** Written beside the check once it succeeds. */
		successLabel?: string;
		/** Replaces the instruction after a failure, until the next slide. */
		errorLabel?: string;
		/** Share of the track the thumb must pass before letting go confirms. The end itself confirms without letting go. */
		threshold?: number;
		/** Milliseconds after a success before the track opens again. `0` stays confirmed. */
		resetAfter?: number;
		/** Nudge the thumb every few seconds until it has been touched, to show that it moves. */
		hint?: boolean;
		/** The label is dim and a band of light crosses it again and again, at rest and while the thumb is dragged over it. `false` leaves the label plain. */
		shimmer?: boolean;
		/** The thumb's idle icon (default: a chevron). */
		icon?: Snippet;
		size?: GlassSlideSize;
		/** Classes of the fill the thumb pulls behind it: its `bg-*` and the `text-*` written on it (upstream's `fillClassName`). */
		fillClass?: string;
		/** `false` leaves the track bare: the thumb pulls no fill behind it, and `fillClass` colours the success alone. */
		fill?: boolean;
		/** The held thumb's rim mirrors the page around the track: a colourful neighbour lights the rim that faces it, and the icon glows. */
		mirror?: boolean;
		disabled?: boolean;
		class?: string;
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { ensureGlassStyles } from '../core/glass-layer.svelte';
	import {
		MARK_GLOW,
		REST,
		bandOf,
		buildSlide,
		markPath,
		sizes,
		svg,
		type Controller,
		type GlassSlideState,
		type SlideLive
	} from './glass-slide-to-confirm';

	const {
		label,
		onConfirm,
		onConfirmError,
		pendingLabel,
		successLabel,
		errorLabel,
		threshold = 0.9,
		resetAfter = 0,
		hint = true,
		shimmer = true,
		icon,
		size = 'md',
		fillClass = 'bg-[#3291FF] text-white',
		fill = true,
		mirror = false,
		disabled = false,
		class: className = ''
	}: GlassSlideToConfirmProps = $props();

	const s = $derived(sizes[size]);
	let phase = $state<GlassSlideState>('idle');
	let failed = $state(false);
	// Swaps animate only after the first slide, never on page load.
	let touched = $state(false);
	let root = $state<HTMLDivElement>();
	let canvas = $state<HTMLCanvasElement>();
	const controller: { current: Controller | null } = { current: null };
	let alive = false;
	let lastStatus = '';

	const toIdle = (didFail: boolean) => {
		phase = 'idle';
		failed = didFail;
		controller.current?.unlock();
	};
	const run = async () => {
		touched = true;
		failed = false;
		phase = 'pending';
		try {
			await onConfirm();
			if (alive) phase = 'success';
		} catch (error) {
			if (alive) toIdle(true);
			onConfirmError?.(error);
		}
	};
	const text = $derived(failed ? (errorLabel ?? label) : label);
	// Only the instruction shimmers: not an error, nor the label of a disabled slide.
	const shimmers = $derived(shimmer && !failed && !disabled);
	// What the gesture reads: always the latest props, without rebuilding the glass.
	const live: { readonly current: SlideLive } = {
		get current() {
			return { run, threshold, hint, disabled, state: phase, fill, mirror, shimmers };
		}
	};

	$effect(() => {
		alive = true;
		return () => {
			alive = false;
		};
	});

	// The thumb's marks are driven by springs: a new phase starts them. The shimmer is looked at again too.
	$effect(() => {
		void phase;
		void shimmers;
		untrack(() => controller.current?.wake());
	});

	$effect(() => {
		if (phase !== 'success' || !resetAfter) return;
		const id = setTimeout(() => toIdle(false), resetAfter);
		return () => clearTimeout(id);
	});

	$effect(() => {
		const track = root;
		const layer = canvas;
		if (!track || !layer) return;
		return untrack(() => {
			ensureGlassStyles();
			return buildSlide({ current: track }, { current: layer }, live as { current: SlideLive }, controller);
		});
	});

	const swap = $derived(touched ? '' : undefined);
	const statusText = $derived(phase === 'pending' ? (pendingLabel ?? '') : phase === 'success' ? (successLabel ?? '') : '');
	// The last status stays written while the track opens again, so it leaves with the track's edge.
	const written = $derived.by(() => {
		if (statusText) lastStatus = statusText;
		return lastStatus;
	});
	const centered = 'absolute flex items-center justify-center overflow-hidden px-2';
	const stacked = 'absolute inset-0 flex items-center justify-center opacity-0';
</script>

<div
	bind:this={root}
	role="slider"
	tabindex={disabled ? -1 : 0}
	aria-label={label}
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={phase === 'idle' ? 0 : 100}
	aria-valuetext={statusText || undefined}
	aria-busy={phase === 'pending'}
	aria-disabled={disabled || phase !== 'idle' ? true : undefined}
	data-glass-host=""
	data-state={phase}
	data-disabled={disabled ? '' : undefined}
	class="relative isolate block w-full cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full font-medium whitespace-nowrap text-neutral-600 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 aria-disabled:cursor-default data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 dark:text-neutral-300 {s.host} {className}"
>
	<canvas bind:this={canvas} aria-hidden="true" style="position:absolute;z-index:30;max-width:none;pointer-events:none;width:0;height:0"></canvas>
	<!-- The track. Once confirmed its left edge retreats into the thumb, carrying the status text. -->
	<span aria-hidden="true" data-glass-slide="track" class="absolute inset-y-0 right-0 left-0">
		<span data-glass-slide="bed" class="absolute inset-x-0 -inset-y-2 rounded-full bg-black/[0.06] dark:bg-white/[0.1]" style:clip-path={REST}></span>
		<!-- The success disc is rounded, not clipped: a clip-path leaves a dark seam on its edge. -->
		<span data-glass-slide="done" class="absolute inset-0 rounded-full opacity-0 {fillClass}"></span>
		<span data-glass-slide="status" class="absolute top-0 right-full flex h-full items-center pr-3 text-neutral-900 opacity-0 dark:text-white">
			{#key written}<span data-glass-in={swap}>{written}</span>{/key}
		</span>
	</span>
	<span aria-hidden="true" data-glass-slide="label" class="{centered} inset-y-0 right-0 {s.label} {failed ? 'text-red-600 dark:text-red-400' : ''}">
		{#if shimmers}
			<!-- The label dim, and over it the same label lit, under a mask shaped like the band of light.
			     Both wait a band's way off to the left until the shimmer runs (and stay there with reduced motion, where the label is plain). -->
			<span class="relative"
				><span class="motion-safe:text-neutral-400 dark:motion-safe:text-neutral-500">{text}</span><span
					data-glass-slide="band"
					class="absolute inset-0 [transform:translateX(-75%)] text-black motion-reduce:hidden dark:text-white"
					style={bandOf(text.length)}><span class="absolute inset-0 [transform:translateX(75%)]">{text}</span></span
				></span
			>
		{:else}
			{text}
		{/if}
	</span>
	<!-- The fill the thumb pulls behind it, with its own copy of the label. -->
	<span aria-hidden="true" data-glass-slide="fill" class="absolute -top-1 left-1 overflow-hidden rounded-full {s.fill} {fillClass}" style:clip-path={REST}>
		<span data-glass-slide="copy" class="{centered} top-1 {s.copy}">{text}</span>
	</span>
	<!-- The thumb: frosted white glass with a dark icon, drawn by the glass engine (the flat disc is
	     only its fallback). It clears while it moves, the icon on top in the fill's text colour (on a
	     bare track: dark on a light page, white on a dark one). Once
	     confirmed the spinner takes the icon's place; on a success the glass takes the fill's colour. -->
	<span
		aria-hidden="true"
		data-glass-slide="thumb"
		class="absolute top-1 left-1 z-40 flex items-center justify-center text-neutral-900 transition-colors duration-150 {fill
			? '[[data-glass-traveling]_&]:text-[color:var(--glass-slide-ink)]'
			: 'dark:[[data-glass-traveling]_&]:text-white'} [&_svg]:shrink-0 {s.thumb}"
	>
		<span
			data-glass-slide="disc"
			class="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.14),0_3px_8px_rgb(0_0_0/0.12)] [[data-glass-moving]_&]:opacity-0"
		></span>
		<span data-glass-slide="mark" class="relative flex {mirror ? MARK_GLOW : ''}">
			<span data-glass-slide="glyph" class="flex">
				{#if icon}
					{@render icon()}
				{:else}
					<svg {...svg} stroke-width="2.25"><path data-glass-slide="ink" d={markPath(0)} /></svg>
				{/if}
			</span>
		</span>
		<span data-glass-slide="spinner" class={stacked}>
			<svg {...svg} stroke-width="2.5" data-glass-spin=""><path d="M21 12a9 9 0 1 1-6.22-8.56" /></svg>
		</span>
		<span data-glass-slide="check" class="{stacked} text-[color:var(--glass-slide-ink)]">
			<svg {...svg} stroke-width={icon ? 2.5 : 2.25}><path d={markPath(1)} /></svg>
		</span>
	</span>
	<span role="status" class="sr-only">{statusText || (failed ? (errorLabel ?? '') : '')}</span>
</div>
