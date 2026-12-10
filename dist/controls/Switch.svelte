<!--
	Switch: an on/off toggle whose knob swells into a clear lens while it crosses the track. Port of
	upstream's `controls/Switch.tsx`.

	  <Switch label="Notifications" description="Banners and sounds" bind:checked={on} />
	  <Switch label="Green" color="#34c759" checked />

	Tap to flip, or hold the knob and drag it across. The behaviour (role, keyboard, the hidden
	input a form reads) is UI SDK's switch; the knob and the track are drawn on the switch's own
	canvas, by the controls' renderer.

	`checked` can be bound (`bind:checked`), or followed through `onChange`, or left alone: without
	either the switch keeps its own state, starting from `checked`.
-->
<script lang="ts" module>
	import type { Theme } from './shared.svelte';

	export type SwitchProps = {
		checked?: boolean;
		onChange?: (checked: boolean) => void;
		label?: string;
		description?: string;
		theme?: Theme;
		/** Colour of the track while on: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
		color?: string;
		size?: 'sm' | 'md' | 'lg';
		labelSide?: 'left' | 'right';
		disabled?: boolean;
		/** Submits with the form around it under this name while on. */
		name?: string;
		/** Names the control when it has no visible `label`. */
		'aria-label'?: string;
		'aria-labelledby'?: string;
		/** Pressed lens size relative to the resting knob. */
		lensScale?: number;
		refraction?: number;
		knobBounce?: number;
	};
</script>

<script lang="ts">
	import { Switch as SwitchControl } from '@ui-sdk/svelte/switch';

	import { drawTrack, scaleOptics } from '../vendor/controls/glass/draw';
	import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, type Spring } from '../vendor/controls/glass/physics';
	import { useGlassCanvas } from './glass/glass-canvas.svelte';
	import { focusRing, useSyncedState } from './shared.svelte';

	// Design units: a 60-unit-tall track with a 51-unit frosted knob (iOS proportions).
	const TRACK = { w: 137, h: 60 };
	const KNOB = { w: 81, h: 51 };
	const PAD = (TRACK.h - KNOB.h) / 2;
	const MARGIN = { x: 60, top: 50, bottom: 130 };
	const heights = { sm: 22, md: 28, lg: 36 };
	/** A flick: let go while the knob still moves at least `speed` px per ms (over the last `window` ms), and it goes the way it was flicked. */
	const FLICK = { speed: 0.11, window: 80 };

	let {
		checked = $bindable(false),
		onChange,
		label = 'Notifications',
		description,
		theme,
		color,
		size = 'md',
		labelSide = 'right',
		disabled = false,
		name,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledby,
		lensScale = 1.55,
		refraction = 26,
		knobBounce = 0.3
	}: SwitchProps = $props();

	const id = $props.id();
	const on = useSyncedState(
		() => checked,
		(next) => {
			checked = next;
			onChange?.(next);
		}
	);
	const unit = $derived(heights[size] / TRACK.h);
	const w = $derived(TRACK.w * unit);
	const h = $derived(TRACK.h * unit);
	const travel = TRACK.w - KNOB.w - PAD * 2;

	const sim = {
		pos: { x: on.current ? 1 : 0, v: 0 } as Spring,
		press: { x: 0, v: 0 } as Spring,
		pressed: false,
		dragPos: null as number | null
	};
	// One pointer at a time (a second finger changes nothing), and where it has been lately: a flick toggles whatever the knob's place.
	let drag: { id: number; startX: number; startPos: number; moved: boolean; trail: { x: number; t: number }[] } | null = null;
	let pointerToggled = false;

	const { canvas } = useGlassCanvas(
		() => ({
			width: (TRACK.w + MARGIN.x * 2) * unit,
			height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
			unit,
			cursorLight: true,
			step(dt, reduced) {
				const s = sim;
				const target = s.dragPos ?? (on.current ? 1 : 0);
				if (reduced) {
					s.pos = { x: target, v: 0 };
					s.press = { x: s.pressed ? 1 : 0, v: 0 };
					return false;
				}
				// The knob swells into the clear lens while it crosses the track, then settles.
				const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08;
				const a = s.dragPos !== null ? stepSpring(s.pos, target, 40, 1, dt) : stepSpring(s.pos, target, 15, 1 - knobBounce, dt);
				const b = stepSpring(s.press, s.pressed || travelling ? 1 : 0, PRESS.omega, PRESS.zeta, dt);
				return a || b;
			},
			draw(bg, _fg, tokens) {
				const s = sim;
				drawTrack(bg, {
					x: MARGIN.x * unit,
					y: (MARGIN.top + TRACK.h / 2) * unit,
					length: w,
					height: h,
					fillEnd: (MARGIN.x + TRACK.w) * unit,
					track: tokens.track,
					accent: color ?? tokens.accent,
					fillOpacity: saturate(s.pos.x)
				});
				const k = (KNOB.h * lensScale) / 120;
				const o = { ...scaleOptics(sliderOptics, k), refraction, cornerRadius: 999 };
				const lens = pressedLens(s.press.x, KNOB, { w: KNOB.w * lensScale, h: KNOB.h * lensScale }, 1, o);
				return {
					...lens,
					x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * travel,
					y: MARGIN.top + TRACK.h / 2,
					stretchX: 1,
					stretchY: 1,
					shiftX: 0,
					// The resting knob stays a white pill in both themes.
					frostCenter: '#ffffff',
					frostEdge: '#e9ebef'
				};
			}
		}),
		// Everything `step` and `draw` read: a new state, colour or look repaints once, as every React render does upstream.
		() => [on.current, w, h, color, lensScale, refraction, knobBounce]
	);

	type SwitchPointerEvent = PointerEvent & { currentTarget: EventTarget & HTMLButtonElement };
	const localX = (e: SwitchPointerEvent) => e.clientX - e.currentTarget.getBoundingClientRect().left;
	const onPointerDown = (e: SwitchPointerEvent) => {
		if (disabled || e.button !== 0 || drag) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		sim.pressed = true;
		drag = { id: e.pointerId, startX: localX(e), startPos: on.current ? 1 : 0, moved: false, trail: [{ x: localX(e), t: e.timeStamp }] };
	};
	const onPointerMove = (e: SwitchPointerEvent) => {
		const d = drag;
		if (!d || e.pointerId !== d.id) return;
		d.trail.push({ x: localX(e), t: e.timeStamp });
		while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > FLICK.window) d.trail.shift();
		const dx = localX(e) - d.startX;
		if (!d.moved && Math.abs(dx) < 3) return;
		d.moved = true;
		sim.dragPos = saturate(d.startPos + dx / (travel * unit));
	};
	const onPointerUp = (e: SwitchPointerEvent) => {
		const d = drag;
		if (d && e.pointerId !== d.id) return;
		drag = null;
		const s = sim;
		s.pressed = false;
		if (!d) return;
		// Taken by the browser (a scroll, a system gesture): nothing is toggled.
		if (e.type === 'pointercancel') {
			s.dragPos = null;
			return;
		}
		const first = d.trail[0];
		const span = e.timeStamp - first.t;
		const speed = span > 0 && span <= FLICK.window * 2 ? (localX(e) - first.x) / span : 0;
		const next = !d.moved ? !on.current : Math.abs(speed) >= FLICK.speed ? speed > 0 : (s.dragPos ?? 0) > 0.5;
		s.dragPos = null;
		pointerToggled = true;
		on.set(next);
	};
</script>

{#snippet control()}
	<SwitchControl
		{id}
		aria-label={ariaLabel}
		aria-labelledby={ariaLabelledby}
		checked={on.current}
		onCheckedChange={(next, details) => {
			// Pointer presses toggle on pointerup; keyboard and label clicks only arrive here.
			if (!pointerToggled) return on.set(next);
			pointerToggled = false;
			details.cancel();
		}}
		{disabled}
		{name}
		onpointerdown={onPointerDown}
		onpointermove={onPointerMove}
		onpointerup={onPointerUp}
		onpointercancel={onPointerUp}
		class="relative shrink-0 cursor-pointer touch-none rounded-full disabled:cursor-not-allowed disabled:opacity-40 {focusRing}"
		style="width: {w}px; height: {h}px"
	>
		<canvas
			{@attach canvas}
			aria-hidden="true"
			class="pointer-events-none absolute"
			style:left="{-MARGIN.x * unit}px"
			style:top="{-MARGIN.top * unit}px"
			style:width="{(TRACK.w + MARGIN.x * 2) * unit}px"
			style:height="{(TRACK.h + MARGIN.top + MARGIN.bottom) * unit}px"
		></canvas>
	</SwitchControl>
{/snippet}

{#if !label}
	<span data-theme={theme} class="inline-flex">{@render control()}</span>
{:else}
	<div data-theme={theme} class="inline-flex items-center gap-3 {labelSide === 'left' ? 'flex-row-reverse' : ''}">
		{@render control()}
		<label for={id} class="relative flex cursor-pointer flex-col select-none">
			<span class="text-[13px] font-medium text-neutral-900 dark:text-white">{label}</span>
			{#if description}<span class="text-[12px] text-neutral-500">{description}</span>{/if}
		</label>
	</div>
{/if}
