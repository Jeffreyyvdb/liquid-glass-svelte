<!--
	RangeSlider: a slider with a glass thumb, a small pill at rest that opens into a wide lens while
	you hold it. Port of upstream's `controls/RangeSlider.tsx`.

	  <RangeSlider label="Brightness" bind:value={brightness} startIcon="moon" endIcon="sun" />
	  <RangeSlider label="Green" color="#34c759" value={45} onChange={save} />

	The behaviour (keyboard steps, the label, the screen reader's gestures, the hidden input a
	form reads) is UI SDK's slider. The drag is the glass's own: the pointer handlers sit on the
	track, so UI SDK's SliderControl is not used. The glass is drawn on the track's own canvas, by
	the controls' renderer (one more WebGL2 context, shared by every control on the page).

	`value` can be bound (`bind:value`), or followed through `onChange`, or left alone: without
	either the slider keeps its own value, starting from `value`.
-->
<script lang="ts" module>
	import type { IconName } from './Icon.svelte';
	import type { Theme } from './shared.svelte';

	export type RangeSliderProps = {
		value?: number;
		onChange?: (value: number) => void;
		min?: number;
		max?: number;
		step?: number;
		label?: string;
		/** Submits the value with the form around it under this name. */
		name?: string;
		theme?: Theme;
		/** Colour of the filled part of the track: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
		color?: string;
		size?: 'sm' | 'md' | 'lg' | 'xl';
		startIcon?: IconName | 'none';
		endIcon?: IconName | 'none';
		showValue?: boolean;
		/** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
		restFrost?: number;
		/** Size of the lens while held: 1 (default) is the full lens, down to 0.57, where it is no taller than the thumb at rest. Its optics shrink with it. */
		lensScale?: number;
		refraction?: number;
		dispersion?: number;
		rimIntensity?: number;
		magnification?: number;
		motionStretch?: number;
		motionSmoothing?: number;
		pressSpeed?: number;
		pressBounce?: number;
	};
</script>

<script lang="ts">
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { untrack } from 'svelte';
	import { Slider, SliderThumb, SliderTrack } from '@ui-sdk/svelte/slider';

	import { drawTrack, scaleOptics } from '../vendor/controls/glass/draw';
	import { PRESS, pressedLens, sliderOptics, stepSpring, saturate, type Spring } from '../vendor/controls/glass/physics';
	import { useGlassCanvas } from './glass/glass-canvas.svelte';
	import Icon from './Icon.svelte';
	import { useElementSize, useSyncedState } from './shared.svelte';

	// The hero slider's design units (params.ts / engine.ts).
	const TRACK = 32;
	const LENS = { w: 245, h: 120 };
	const REST = { w: 132, h: 68 };
	const PRESS_LEAD = 22;
	/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
	const MIN_LENS = REST.h / LENS.h;
	const MARGIN = { x: 80, top: 80, bottom: 220 };
	const trackHeights = { sm: 8, md: 12, lg: 18, xl: 26 };

	let {
		value = $bindable(50),
		onChange,
		min = 0,
		max = 100,
		step = 1,
		label = 'Volume',
		name,
		theme,
		color,
		size = 'md',
		startIcon = 'none',
		endIcon = 'none',
		showValue = true,
		restFrost = 1,
		lensScale = 1,
		refraction = 37,
		dispersion = 0.12,
		rimIntensity = 0.55,
		magnification = 0,
		motionStretch = 3,
		motionSmoothing = 30,
		pressSpeed = PRESS.omega,
		pressBounce = 1 - PRESS.zeta
	}: RangeSliderProps = $props();

	const current = useSyncedState(
		() => value,
		(next) => {
			value = next;
			onChange?.(next);
		}
	);
	const area = useElementSize<HTMLDivElement>();
	const areaW = $derived(area.size.width);

	const unit = $derived(trackHeights[size] / TRACK);
	const length = $derived(Math.max(areaW / unit, 1));
	const areaH = $derived(REST.h * unit + 8);
	const fraction = $derived(max > min ? saturate((current.current - min) / (max - min)) : 0);

	const sim = { value: { x: untrack(() => fraction), v: 0 } as Spring, press: { x: 0, v: 0 } as Spring, stretch: 0, pressed: false };
	// One pointer at a time (a second finger changes nothing). `before`: the value the press found, put back if the browser takes the touch for a scroll before it has moved the thumb.
	let drag: { id: number; startX: number; startFraction: number; before: number; moved: boolean } | null = null;
	const scale = $derived(Math.min(1, Math.max(MIN_LENS, lensScale)) || 1);
	const full = $derived({ ...sliderOptics, refraction, dispersion, rimIntensity, magnification });
	// At 1 nothing is scaled: the lens and its optics are the ones the slider has always had.
	const optics = $derived(scale === 1 ? full : scaleOptics(full, scale));
	const held = $derived(scale === 1 ? LENS : { w: LENS.w * scale, h: LENS.h * scale });

	const glassCenter = () => {
		const s = sim;
		const lens = pressedLens(s.press.x, REST, held, restFrost, optics);
		const pc = saturate(s.press.x);
		const inset = lens.hx * (1 - 0.44 * pc);
		return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * scale * pc)) };
	};

	const { canvas } = useGlassCanvas(
		() => ({
			width: areaW + MARGIN.x * 2 * unit,
			height: (MARGIN.top + MARGIN.bottom) * unit,
			unit,
			cursorLight: true,
			step(dt, reduced) {
				const s = sim;
				const pressTarget = s.pressed ? 1 : 0;
				if (reduced) {
					s.value = { x: fraction, v: 0 };
					s.press = { x: pressTarget, v: 0 };
					s.stretch = 0;
					return false;
				}
				const moving = stepSpring(s.value, fraction, Math.max(motionSmoothing, 0.01), 1, dt);
				// Velocity-driven squash & stretch
				const speed = s.value.v * length;
				const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch));
				s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18);
				const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce));
				const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt);
				return moving || pressing || Math.abs(s.stretch) > 1e-4;
			},
			draw(bg, _fg, tokens) {
				const s = sim;
				drawTrack(bg, {
					x: MARGIN.x * unit,
					y: MARGIN.top * unit,
					length: areaW,
					height: TRACK * unit,
					fillEnd: (MARGIN.x + s.value.x * length) * unit,
					track: tokens.track,
					accent: color ?? tokens.accent
				});
				const { lens, x } = glassCenter();
				return {
					...lens,
					x: MARGIN.x + x,
					y: MARGIN.top,
					stretchX: 1 + Math.abs(s.stretch),
					stretchY: 1 - Math.abs(s.stretch) * 0.45,
					shiftX: s.stretch * -60,
					// The resting thumb is a white pill in both themes; it turns to glass only while held.
					frostCenter: '#ffffff',
					frostEdge: '#e9ebef'
				};
			}
		}),
		// Everything `step` and `draw` read: a new value, colour or look repaints once, as every React render does upstream.
		() => [fraction, length, scale, optics, held, restFrost, color, motionStretch, motionSmoothing, pressSpeed, pressBounce]
	);

	const setFraction = (f: number) => {
		const raw = min + saturate(f) * (max - min);
		current.set(Math.min(max, Math.max(min, Math.round(raw / step) * step)));
	};
	type TrackPointerEvent = PointerEvent & { currentTarget: EventTarget & HTMLDivElement };
	const localX = (e: TrackPointerEvent) => e.clientX - e.currentTarget.getBoundingClientRect().left;

	const onPointerDown = (e: TrackPointerEvent) => {
		if (e.button !== 0 || drag) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		sim.pressed = true;
		const before = current.current;
		const x = localX(e);
		const { lens, x: gx } = glassCenter();
		let start = fraction;
		// Clicked the track rather than the glass: jump there, then drag relative to it.
		if (Math.abs(x / unit - gx) > lens.hx + 8) {
			start = x / areaW;
			setFraction(start);
		}
		drag = { id: e.pointerId, startX: x, startFraction: start, before, moved: false };
		e.preventDefault();
	};
	const onPointerMove = (e: TrackPointerEvent) => {
		const d = drag;
		if (!d || e.pointerId !== d.id) return;
		const dx = localX(e) - d.startX;
		if (Math.abs(dx) > 3) d.moved = true;
		setFraction(d.startFraction + dx / areaW);
	};
	const onPointerUp = (e: TrackPointerEvent) => {
		const d = drag;
		if (d && e.pointerId !== d.id) return;
		// A touch the page took for a scroll leaves the value as it found it.
		if (d && e.type === 'pointercancel' && !d.moved) current.set(d.before);
		drag = null;
		sim.pressed = false;
	};
</script>

<Field data-theme={theme} class="flex w-full max-w-md flex-col gap-2">
	{#if label || showValue}
		<div class="flex items-center justify-between px-1 text-[13px] font-medium">
			<FieldLabel class="text-neutral-900 dark:text-white">{label}</FieldLabel>
			{#if showValue}<span class="text-neutral-500 tabular-nums">{Math.round(current.current)}</span>{/if}
		</div>
	{/if}
	<Slider
		value={current.current}
		onValueChange={(next) => current.set(next as number)}
		{min}
		{max}
		{step}
		largeStep={(max - min) / 10}
		{name}
		class="flex items-center gap-4 text-neutral-500"
	>
		{#if startIcon !== 'none'}<Icon name={startIcon} size={Math.max(14, trackHeights[size] + 4)} class="relative z-10" />{/if}
		<SliderTrack
			{@attach area.ref}
			onpointerdown={onPointerDown}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerUp}
			class="relative flex-1 cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]"
			style="height: {areaH}px"
		>
			<canvas
				{@attach canvas}
				aria-hidden="true"
				class="pointer-events-none absolute"
				style:left="{-MARGIN.x * unit}px"
				style:top="{areaH / 2 - MARGIN.top * unit}px"
				style:width="{areaW + MARGIN.x * 2 * unit}px"
				style:height="{(MARGIN.top + MARGIN.bottom) * unit}px"
			></canvas>
			<!-- The thumb carries the input that takes focus; the canvas draws the glass. -->
			<SliderThumb class="pointer-events-none size-px" />
		</SliderTrack>
		{#if endIcon !== 'none'}<Icon name={endIcon} size={Math.max(14, trackHeights[size] + 4)} class="relative z-10" />{/if}
	</Slider>
</Field>
