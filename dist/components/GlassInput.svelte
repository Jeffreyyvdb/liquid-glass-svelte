<!--
	GlassInput — a text field of liquid glass whose clear button is a droplet of it.

	  empty     [ Email                      ]        one body
	  typed     [ hollis@exam|        ]  ( × )        the clear button pinches off the field's end
	  cleared   [ Email                      ]        it melts back in as the text goes

	  <GlassInput placeholder="Email" type="email" clearLabel="Clear email" />
	  <GlassInput start="https://" defaultValue="example.com" aria-label="Website" />

	Wrap it in UI SDK's Field for a visible label, a description and errors (`<Field><FieldLabel>
	Email</FieldLabel><GlassInput /></Field>`); the field names it and marks it invalid. `start` and
	`end` sit inside the glass beside the text (an icon, `https://`, `.com`): text or a snippet, and
	pressing them focuses the field. Every native input prop goes to the input itself (type, name,
	autocomplete, required, pattern…), and so do UI SDK's `value` (bind it), `defaultValue`,
	`onValueChange` and `controller`.

	UI SDK's Input owns the behaviour (the native field, the form, the Field it is in, the reasons
	a value changes); the kit's engine draws the glass, Search's field glass, frosted, so a field
	and a search field side by side are one material. The field is a surface, the droplet
	included: a press lights it where it lands, and placing the caret melts nothing. The droplet
	melts in only when the text is gone. Without WebGL2 it is a plain frosted field with a clear
	button at its end.

	A value that fails its check shakes the field from side to side (`shake`; inside a Field, the
	whole Field: its label and its message with it): when a form is
	submitted with it (the input's `invalid` event) and when your code marks it invalid (a Field's
	`invalid`). GlassInputError, below it in the Field, is the message: a pill that rises in under
	the field, goes up and out of a blur two seconds later (`hideAfter`), and comes in anew on every
	failed submit. Both are Lué Studio's contact form (lue.studio/contact), taken from its code and
	checked frame by frame against a recording of it: the shake is motion's
	`animate(card, { x: [0, -2, 2, -2, 2, 0] }, { duration: 0.2, ease: 'easeIn' })` (easeIn on each
	of the five steps), and the pill's motion is its `initial`, `animate`, `exit` and spring, written
	here as Web Animations (INPUT_SHAKE, INPUT_ERROR).

	  <Field name="email">
	    <FieldLabel>Email</FieldLabel>
	    <GlassInput type="email" required />
	    <GlassInputError match="valueMissing">Enter your email.</GlassInputError>
	    <GlassInputError match="typeMismatch">That is not an email address.</GlassInputError>
	  </Field>

	Port of upstream's `glass-input.tsx`; GlassInputError and its pill are `GlassInputError.svelte`
	and `GlassInputErrorPill.svelte`, and the constants they share are exported from here.
-->
<script lang="ts" module>
	import { Input, InputGroup, createInputController } from '@ui-sdk/svelte/input';
	import type { ComponentProps, Snippet } from 'svelte';
	import type { GlassMaterial, GlassOptics } from '../core/glass-layer.svelte';

	/** Leaves out a prop UI SDK declares so this one can give it another type. With UI SDK's index signature the key itself stays accepted, so this does not forbid a prop; `Omit` would turn every other prop into `unknown`. */
	type Without<T, K extends PropertyKey> = { [P in keyof T as P extends K ? never : P]: T[P] };

	export type GlassInputSize = 'sm' | 'md' | 'lg';


	export type GlassInputProps = {
		/** 32, 40 or 48 px tall. Default `md`. */
		size?: GlassInputSize;
		/** Inside the glass, before the text: an icon (a snippet), or text such as `https://`. Not part of the value. */
		start?: string | Snippet;
		/** Inside the glass, after the text (before the droplet): an icon (a snippet), or text such as `.com`. */
		end?: string | Snippet;
		/** A clear button that pinches off the field's end as a droplet while there is text. Default `true`. */
		clearable?: boolean;
		/** The clear button's accessible name. Write it in the page's language. Default `'Clear'`. */
		clearLabel?: string;
		/** Shake from side to side when the value fails its check (a submit, or a Field's `invalid`); inside a Field the whole Field shakes, its label and message too. Default `true`. */
		shake?: boolean;
		/** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the field's own `bg-*` class. */
		material?: GlassMaterial;
		/** Clear glass: how much tint covers the backdrop (0–1, default 0.74, as Search's). */
		tint?: number;
		/** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 3.5, as Search's). */
		blur?: number;
		/** Fine-tuning of the glass (see GlassOptics). */
		optics?: GlassOptics;
		/** On the glass: its width (`w-80`, `w-full`; 18rem by default) and, for tinted glass, its `bg-*`. */
		class?: string;
		/** On the native input inside. */
		inputClass?: string;
	} & Without<ComponentProps<typeof Input>, 'class' | 'size' | 'render' | 'children'> & {
		/** The field is UI SDK's input inside the glass; it renders no element of yours and has no children. */
		render?: never;
		children?: never;
	};

	// Text is 16 px on a phone at every size, or iOS zooms the page in on focus.
	const sizes: Record<GlassInputSize, { h: number; pad: number; text: string; icon: string }> = {
		sm: { h: 32, pad: 12, text: 'text-[16px] sm:text-[13px]', icon: '[&_svg]:size-3.5' },
		md: { h: 40, pad: 16, text: 'text-[16px] sm:text-sm', icon: '[&_svg]:size-4' },
		lg: { h: 48, pad: 18, text: 'text-[16px]', icon: '[&_svg]:size-[18px]' }
	};

	// Apart, the body ends this far from the host's end (× its height): the droplet, as tall as the
	// field, and the engine's gap (DROPLET_GAP in glass-layer.svelte.ts, 0.25). The text's room closes by it.
	const APART = 1.25;

	// Search's field glass: Button's glass with a frosted face that takes a quarter of the kit's
	// light, a hairline of dark on its very edge, vivid colour through it and Card's shadow. The same
	// values as OPTICS in GlassSearch.svelte, so a field and a search field side by side are one material.
	const OPTICS: GlassOptics = {
		outlineColor: '#000000',
		outlineAlpha: 0.13,
		outlineWidth: 0.85,
		inner: 0.25,
		reflection: 0.25,
		caustic: 0.25,
		rim: 0.75,
		mirror: 0.25,
		saturation: 2,
		shadow: 1.74,
		shadowSoftness: 4.17,
		shadowOffset: 1.82,
		shadowFlush: true
	};

	// The look before the glass draws (first paint, and the permanent look without WebGL2).
	const fallback: Record<GlassMaterial, string> = {
		// Text follows the glass's own tone once it draws, so it reads on any backdrop.
		clear:
			'border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
		tinted: ''
	};

	const ease = 'ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none';

	/**
	 * The shake of a value that fails its check: these steps of `translateX` (px) in this long (ms),
	 * each step on this curve (motion's easeIn). Lué Studio's numbers: do not tune them casually.
	 */
	export const INPUT_SHAKE = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: 'cubic-bezier(.42,0,1,1)' };

	/**
	 * GlassInputError's pill. It comes in from `from` on a spring (motion's `bounce` and
	 * `visualDuration`), stays `hideAfter` ms, and goes to `leave` in `leave.ms` on `leave.ease`
	 * (motion's easeOut). Lué Studio's numbers: do not tune them casually.
	 */
	export const INPUT_ERROR = {
		from: { y: 20, scale: 0.9, blur: 4 },
		spring: { bounce: 0.2, visualDuration: 0.2 },
		hideAfter: 2000,
		leave: { y: -20, scale: 1.4, blur: 12, ms: 300, ease: 'cubic-bezier(0,0,.58,1)' }
	};

	/**
	 * motion's spring for `bounce` and `visualDuration`, as Web Animations take it: a `linear()` curve
	 * and the time it takes to settle. Stiffness (2π / (1.2 × visualDuration))², damping
	 * 2 × (1 − bounce) × √stiffness, mass 1: motion's own conversion. It overshoots (scale past 1, the
	 * pill a little above its place), as motion's does.
	 */
	export function springCurve({ bounce, visualDuration }: { bounce: number; visualDuration: number }) {
		const omega = (2 * Math.PI) / (visualDuration * 1.2);
		const zeta = Math.min(1, Math.max(0.05, 1 - bounce));
		const damped = omega * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
		const left = (t: number) => Math.exp(-zeta * omega * t) * (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t));
		// Settled once what is left of the way is under a thousandth, for good.
		const seconds = Math.log(1000 * Math.hypot(1, (zeta * omega) / damped)) / (zeta * omega);
		const steps = 48;
		const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : 1 - left((seconds * i) / steps)).toFixed(4));
		return { ms: Math.round(seconds * 1000), easing: `linear(${points.join(', ')})` };
	}

	export const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

	/**
	 * Starts an animation on the frame it was asked for, as motion does (its time counts from that
	 * frame's start), not on the next one, where Web Animations would begin it: a frame sooner.
	 */
	export function now(animation: Animation) {
		const time = document.timeline.currentTime;
		if (time !== null) animation.startTime = time as number;
		return animation;
	}
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { glass } from '../core/glass-layer.svelte';

	let {
		size = 'md',
		start,
		end,
		clearable = true,
		clearLabel = 'Clear',
		shake = true,
		material = 'clear',
		tint = 0.74,
		blur = 3.5,
		optics,
		class: className = '',
		inputClass = '',
		controller,
		value = $bindable(),
		defaultValue,
		onValueChange,
		disabled,
		readOnly,
		...rest
	}: GlassInputProps = $props();

	const s = $derived(sizes[size]);
	const glassOptics = $derived<GlassOptics>({ ...OPTICS, ...optics, dark: { ...OPTICS.dark, ...optics?.dark } });
	const own = createInputController();
	const field = $derived(controller ?? own);
	// Whether there is text: the value when it is yours, else what the field holds after each change
	// (read back from the field, so a change your `onValueChange` cancels changes nothing here).
	// svelte-ignore state_referenced_locally: `defaultValue` only seeds it
	let typed = $state((defaultValue ?? '') !== '');
	const filled = $derived(value !== undefined ? value !== '' : typed);
	const out = $derived(clearable && filled && !disabled && !readOnly);

	const clear = (event: MouseEvent) => {
		// As UI SDK's own clear part does: the change says why, and the caret goes back to the field.
		field.clear({ reason: 'clear-press', event });
		field.focus();
	};

	// A value that fails its check shakes the field (INPUT_SHAKE): on a submit (`invalid`, also
	// when it comes again for the same value) and when it is marked invalid. The two come together
	// on a first submit: the second is let go if the shake has only just begun.
	// Inside UI SDK's Field the whole Field shakes, its label and its message with the field, as the
	// card around Lué's field does; alone, the field.
	/** The body of upstream's shake effect, unchanged from `const glass` down: `host` is its ref. */
	function buildShake(host: { current: HTMLElement | null }, shake: boolean) {
		const glass = host.current;
		const input = glass?.querySelector('input');
		const el = glass?.closest<HTMLElement>('[data-slot="field"]') ?? glass;
		if (!el || !input || !shake) return;
		let running: Animation | undefined;
		const play = () => {
			if (reduced()) return;
			if (running?.playState === 'running' && Number(running.currentTime ?? 0) < 60) return;
			running?.cancel();
			running = now(
				el.animate(
					INPUT_SHAKE.x.map((x) => ({ transform: `translateX(${x}px)`, easing: INPUT_SHAKE.ease })),
					{ duration: INPUT_SHAKE.ms }
				)
			);
		};
		let was = input.getAttribute('aria-invalid') === 'true';
		const watch = new MutationObserver(() => {
			const now = input.getAttribute('aria-invalid') === 'true';
			if (now && !was) play();
			was = now;
		});
		watch.observe(input, { attributes: true, attributeFilter: ['aria-invalid'] });
		input.addEventListener('invalid', play);
		return () => {
			watch.disconnect();
			input.removeEventListener('invalid', play);
			running?.cancel();
		};
	}
	let hostEl = $state.raw<HTMLElement | null>(null);
	const reach: Attachment<HTMLElement> = (el) => {
		hostEl = el;
		return () => {
			hostEl = null;
		};
	};
	$effect(() => {
		const host = { current: hostEl };
		const on = shake;
		return untrack(() => buildShake(host, on));
	});

	// Your width, or 18rem.
	const width = $derived(/(^|\s)!?(w-|max-w-full)/.test(className) ? '' : 'w-72 max-w-full');
</script>

{#snippet content(part: string | number | Snippet)}
	{#if typeof part === 'function'}{@render part()}{:else}{part}{/if}
{/snippet}

<!-- The glass layer is the host's first child: the attachment puts its canvas there. Still under the pointer, as a field is. -->
<InputGroup
	data-glass-host=""
	style="height: {s.h}px; padding-left: {s.pad}px; padding-right: {s.pad}px"
	class="group/glass relative inline-flex shrink-0 cursor-text items-center gap-2 rounded-full has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-40 {s.text} {s.icon} {width} {fallback[material]} {className}"
	{@attach glass(() => ({ material, tint, blur, swell: false, droplet: clearable ? (out ? 'apart' : 'merged') : 'none', optics: glassOptics }))}
	{@attach reach}
>
	{#if start}<span class="flex shrink-0 items-center whitespace-nowrap opacity-60 select-none">{@render content(start)}</span>{/if}
	<Input
		controller={field}
		bind:value
		{defaultValue}
		{disabled}
		{readOnly}
		onValueChange={(next, details) => {
			onValueChange?.(next, details);
			queueMicrotask(() => (typed = field.getValue() !== ''));
		}}
		class="h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-current/50 disabled:cursor-not-allowed {inputClass}"
		{...rest}
	/>
	{#if end}<span class="flex shrink-0 items-center whitespace-nowrap opacity-60 select-none">{@render content(end)}</span>{/if}
	{#if clearable}
		<!-- The text's room closes as the body pulls back from the droplet (a child, so the glass
			re-reading the host's colours never cuts its transition). -->
		<span aria-hidden="true" class="-ml-2 shrink-0 transition-[width] duration-300 {ease}" style="width: {out ? s.h * APART - s.pad / 2 : 0}px"></span>
		<!-- The droplet: the glass draws it at the host's end while there is text. The button
			rides in it, and its cross comes in out of a blur once the droplet has pinched off. -->
		<button
			type="button"
			data-glass-drop=""
			aria-label={clearLabel}
			aria-hidden={!out || undefined}
			tabindex={out ? 0 : -1}
			onclick={clear}
			style="width: {s.h}px; height: {s.h}px"
			class="absolute top-1/2 -translate-y-1/2 {material === 'clear' ? '-right-px' : 'right-0'} grid cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] {out ? '' : 'pointer-events-none'}"
		>
			<span
				aria-hidden="true"
				class="grid place-items-center transition-[opacity,scale,filter] {ease} {out ? 'scale-100 opacity-70 blur-none delay-150 duration-300' : 'scale-[.4] opacity-0 blur-[6px] duration-150 motion-reduce:scale-100 motion-reduce:blur-none'}"
			>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true">
					<path d="M7 7l10 10M17 7 7 17" />
				</svg>
			</span>
		</button>
	{/if}
</InputGroup>
