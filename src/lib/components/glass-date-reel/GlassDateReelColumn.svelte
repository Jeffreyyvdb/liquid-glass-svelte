<!-- Upstream's `ReelColumn`: one reel, and over it UI SDK's segment (the spinbutton the keyboard, the form and assistive technology use). -->
<script lang="ts">
	import type { DateInputSegmentData } from '@ui-sdk/svelte/date-input';
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { rubberBand } from '../../vendor/engine';
	import GlassDateReelSegment from './GlassDateReelSegment.svelte';
	import { DATE_REEL, NODES, compose, fade, index, reelSegments, specOf, valueAt, type GlassDateReelMode, type Reels } from './reels';

	type PointerOnReel = PointerEvent & { currentTarget: EventTarget & HTMLDivElement };

	let {
		segment,
		disabled,
		readOnly,
		order,
		reels,
		locale,
		step,
		years,
		mode,
		ctl,
		height,
		playing
	}: {
		segment: DateInputSegmentData;
		disabled: boolean;
		readOnly: boolean;
		order: number;
		reels: Reels;
		locale: string | undefined;
		step: number;
		years: [number, number];
		mode: GlassDateReelMode;
		ctl: { setValue: (value: string | null) => boolean };
		height: number;
		playing: boolean;
	} = $props();

	let el = $state<HTMLDivElement>();
	let drum = $state<HTMLSpanElement>();
	let lens = $state<HTMLSpanElement>();

	// The spec is rebuilt only when what it is made of changes, not whenever UI SDK hands over a new segment object.
	const type = $derived(segment.type);
	const low = $derived(segment.min);
	const high = $derived(segment.max);
	const yearFrom = $derived(years[0]);
	const yearTo = $derived(years[1]);
	const spec = $derived(specOf({ type, min: low, max: high } as DateInputSegmentData, locale, step, [yearFrom, yearTo]));

	// The reel's model: made once, its entries kept up to date (a month changes the days).
	$effect(() => {
		const kind = type;
		const entries = spec;
		untrack(() => {
			let reel = reels.reels.get(kind);
			const raw = segment.value === null ? 0 : index(entries, segment.value);
			const at = entries.cyclic ? raw : Math.max(0, Math.min(entries.count - 1, raw));
			if (!reel) {
				reel = {
					spec: entries,
					pos: at,
					target: at,
					value: segment.value,
					motion: 'rest',
					spring: { x: at, v: 0 },
					pace: DATE_REEL.spring,
					rate: DATE_REEL.friction,
					wait: 0,
					commit: false,
					wheelTarget: at,
					wheelIdle: 0,
					drag: null,
					el: null,
					drum: [],
					lens: [],
					shown: []
				};
				reels.reels.set(kind, reel);
			} else if (reel.spec !== entries) {
				const resting = reel.motion === 'rest';
				reel.spec = entries;
				if (resting) reel.pos = reel.target = reel.spring.x = at;
			}
			reel.el = el ?? null;
			reel.drum = Array.from(drum?.children ?? []) as HTMLElement[];
			reel.lens = Array.from(lens?.children ?? []) as HTMLElement[];
			reel.shown = [];
			reels.draw(reel);
		});
	});

	$effect(() => {
		const kind = type;
		return () => void reels.reels.delete(kind);
	});

	// The wheel turns the reel too (not the page); it lands on the nearest entry once the wheel stops.
	const wheel: Attachment<HTMLDivElement> = (node) => {
		const onWheel = (e: WheelEvent) => {
			const reel = reels.reels.get(type);
			if (!reel || disabled || readOnly) return;
			e.preventDefault();
			const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * node.clientHeight : e.deltaY;
			if (reel.motion !== 'wheel') {
				reel.wheelTarget = reel.motion === 'rest' ? reel.target : reel.pos;
				reel.spring.x = reel.pos;
			}
			reel.motion = 'wheel';
			reel.commit = true;
			reel.wait = 0;
			reel.wheelIdle = 0;
			reel.wheelTarget += dy / DATE_REEL.wheel;
			if (!spec.cyclic) reel.wheelTarget = Math.max(0, Math.min(spec.count - 1, reel.wheelTarget));
			reels.wake();
		};
		node.addEventListener('wheel', onWheel, { passive: false });
		return () => node.removeEventListener('wheel', onWheel);
	};

	const rowPx = DATE_REEL.drag;

	const onPointerDown = (e: PointerOnReel) => {
		const reel = reels.reels.get(type);
		if (!reel || disabled || e.button !== 0) return;
		// The press focuses the reel's input (for the keyboard) without placing a caret or selecting,
		// and without the focus ring: an input shows it however it was focused, so a press marks it
		// (`data-pressed`) and the ring waits for a key.
		e.preventDefault();
		const input = e.currentTarget.querySelector('input') as HTMLInputElement | null;
		if (input) {
			input.dataset.pressed = '';
			input.focus({ preventScroll: true });
		}
		if (readOnly) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		// A reel caught while it turns stops where it is.
		reel.motion = 'drag';
		reel.wait = 0;
		reel.drag = { y0: e.clientY, pos0: reel.pos, samples: [{ t: performance.now(), y: e.clientY }], moved: 0, pointer: e.pointerId };
		e.currentTarget.closest('[data-slot]')?.setAttribute('data-dragging', '');
	};

	const onPointerMove = (e: PointerOnReel) => {
		const reel = reels.reels.get(type);
		const drag = reel?.drag;
		if (!reel || !drag || drag.pointer !== e.pointerId) return;
		drag.moved = Math.max(drag.moved, Math.abs(e.clientY - drag.y0));
		drag.samples.push({ t: performance.now(), y: e.clientY });
		if (drag.samples.length > 8) drag.samples.shift();
		// One row per row of arc at the band: the drum's face moves with the finger.
		const raw = drag.pos0 - (e.clientY - drag.y0) / rowPx;
		const { limit, resistance } = DATE_REEL.stretch;
		const last = reel.spec.count - 1;
		reel.pos = reel.spec.cyclic ? raw : raw < 0 ? -rubberBand(-raw, limit, resistance) : raw > last ? last + rubberBand(raw - last, limit, resistance) : raw;
		reels.draw(reel);
	};

	const onPointerUp = (e: PointerOnReel) => {
		const reel = reels.reels.get(type);
		const drag = reel?.drag;
		if (!reel || !drag || drag.pointer !== e.pointerId) return;
		reel.drag = null;
		e.currentTarget.closest('[data-slot]')?.removeAttribute('data-dragging');
		const { spec } = reel;
		// A tap off the band turns the entry that was tapped in.
		if (drag.moved < 4 && e.type === 'pointerup') {
			const box = e.currentTarget.getBoundingClientRect();
			const R = DATE_REEL.radius * DATE_REEL.row;
			const y = Math.max(-1, Math.min(1, (e.clientY - (box.top + box.height / 2)) / R));
			const rows = Math.asin(y) / DATE_REEL.angle;
			reels.settle(reel, reels.land(reel, reel.pos + rows), { commit: true });
			return;
		}
		// The finger's speed over its last moves (60 ms), in entries a second: none if it had stopped.
		const now = performance.now();
		const recent = drag.samples.filter((s) => now - s.t < 60);
		const first = recent[0];
		const end = recent[recent.length - 1];
		const span = first && end ? (end.t - first.t) / 1000 : 0;
		const v = span > 0.004 ? -((end.y - first.y) / rowPx) / span : 0;
		reel.spring.v = v;
		const past = !spec.cyclic && (reel.pos < 0 || reel.pos > spec.count - 1);
		if (!past && Math.abs(v) > 0.5) {
			// A flick glides on and slows by friction; it lands on the entry it reaches, and the glide is
			// reshaped a little so that it ends there exactly.
			const target = reels.land(reel, reel.pos + v / DATE_REEL.friction);
			const rate = v / (target - reel.pos);
			if (rate > 1 && rate < 8) {
				reel.target = target;
				reel.rate = rate;
				reel.motion = 'glide';
				reel.commit = true;
				reel.wait = 0;
				reels.wake();
				return;
			}
			reels.settle(reel, target, { commit: true });
			reel.spring.v = v;
			return;
		}
		reels.settle(reel, reels.land(reel, reel.pos), { commit: true });
	};

	// Keys the reel takes over from UI SDK. With a minute step, the arrow keys go from entry to entry
	// (UI SDK steps by one minute), and a typed minute between two entries is taken to the nearer one
	// when the reel is left. The year reel ends where its wheel ends (UI SDK's year runs from 1 to
	// 9999 and goes round): Home and End go to its first and last year, and the arrows stop there.
	const onKeyDownCapture = (e: KeyboardEvent) => {
		reels.keyAt = performance.now();
		if (e.key !== 'Shift' && e.target instanceof HTMLElement) delete e.target.dataset.pressed;
		if (readOnly || disabled || segment.value === null) return;
		const at = index(spec, segment.value);
		let to: number | null = null;
		if (spec.type === 'year') {
			const by = { ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
			if (e.key === 'Home') to = 0;
			else if (e.key === 'End') to = spec.count - 1;
			else if (by) to = Math.max(0, Math.min(spec.count - 1, at + by));
		} else if (spec.step > 1) {
			const by = { ArrowUp: 1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[e.key];
			if (by) to = at + by;
		}
		if (to === null) return;
		e.preventDefault();
		e.stopPropagation();
		ctl.setValue(compose(reelSegments(reels), mode, { [spec.type]: valueAt(spec, to) }));
	};
	const onBlur = (e: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) => {
		delete e.currentTarget.dataset.pressed;
		if (spec.step === 1 || segment.value === null || segment.value % spec.step === 0) return;
		ctl.setValue(compose(reelSegments(reels), mode, { minute: valueAt(spec, index(spec, segment.value)) }));
	};

	const labels = $derived(Array.from({ length: Math.min(spec.count, 400) }, (_, i) => spec.label(spec.min + i * spec.step)));
	const item = 'absolute inset-x-0 top-1/2 text-center whitespace-nowrap will-change-transform';
	const itemStyle = `height: ${DATE_REEL.row}px; margin-top: ${-DATE_REEL.row / 2}px; line-height: ${DATE_REEL.row}px; opacity: 0`;
</script>

<!-- The pointer and key handlers turn the reel; UI SDK's segment inside it is what assistive technology and the keyboard reach. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={el}
	data-reel={segment.type}
	onpointerdown={onPointerDown}
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
	onpointercancel={onPointerUp}
	onkeydowncapture={onKeyDownCapture}
	{@attach wheel}
	class="relative cursor-grab touch-none px-2 text-lg tabular-nums in-data-dragging:cursor-grabbing in-data-disabled:cursor-default in-data-disabled:opacity-50"
	style="height: {height}px; --reel-i: {order}"
>
	<!-- As wide as its widest entry. -->
	<span aria-hidden="true" class="invisible grid font-medium" style="height: {DATE_REEL.row}px; line-height: {DATE_REEL.row}px; margin-top: {height / 2 - DATE_REEL.row / 2}px">
		{#each labels as l, i (i)}
			<span class="col-start-1 row-start-1 whitespace-nowrap">{l}</span>
		{/each}
	</span>
	<!-- The drum: every row, faint, under the band. -->
	<span
		bind:this={drum}
		aria-hidden="true"
		data-reel-drum=""
		class="pointer-events-none absolute inset-x-2 inset-y-0 z-0 text-neutral-500 in-data-reel-intro:opacity-0 dark:text-neutral-400"
		style="transition: {fade(playing ? order : 0)}"
	>
		{#each { length: NODES } as _, i (i)}
			<span data-reel-item="" class={item} style={itemStyle}></span>
		{/each}
	</span>
	<!-- What the band holds, sharp, over it. -->
	<span
		bind:this={lens}
		aria-hidden="true"
		data-reel-drum=""
		data-reel-window=""
		class="pointer-events-none absolute inset-x-2 z-[2] overflow-hidden font-medium text-neutral-900 in-data-reel-intro:opacity-0 in-data-invalid:text-[#FF3B30] dark:text-white dark:in-data-invalid:text-[#FF453A]"
		style="top: {height / 2 - DATE_REEL.row / 2}px; height: {DATE_REEL.row}px; transition: {fade(playing ? order : 0)}"
	>
		{#each { length: NODES } as _, i (i)}
			<span data-reel-item="" class={item} style="{itemStyle}; top: {DATE_REEL.row / 2}px"></span>
		{/each}
	</span>
	<!-- UI SDK's segment: the spinbutton the keyboard, the form and assistive technology use, over the
		whole reel, its text out of sight. No on-screen keyboard: on a phone the reel is turned.
		UI SDK selects the segment's text whenever its value changes while it has focus. iOS draws
		that selection itself, over the page, and ignores ::selection on a field: a dark box at the
		start of the reel, in the band, all the while it turns. It leaves out the selection of a
		field that is fully transparent, so a field focused by a press is (`data-pressed`). -->
	<GlassDateReelSegment
		{mode}
		{segment}
		inputmode="none"
		onblur={onBlur}
		class="absolute inset-0 z-[3] size-full cursor-[inherit] appearance-none rounded-xl bg-transparent text-transparent caret-transparent outline-none! selection:bg-transparent data-pressed:opacity-0 focus-visible:not-data-pressed:ring-2 focus-visible:not-data-pressed:ring-[#3291FF]"
	/>
</div>
