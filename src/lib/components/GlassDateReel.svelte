<!--
	GlassDateReel — a date and time picker of wheels that turn through one band across them.

	      Sep   24   2026    8   55   AM
	    ( Oct   25   2027    9   00   PM )      ← the band: one quiet fill across every reel
	      Nov   26   2028   10   05

	  <GlassDateReel aria-label="Send at" defaultValue="2026-12-10T09:00" />
	  <GlassDateReel mode="date" min="2026-01-01" max="2027-12-31" bind:value={day} />
	  <GlassDateReel mode="time" minuteStep={5} hourCycle={24} />

	Every reel is a segment of UI SDK's Date Input (Time Input with `mode="time"`): the segment's
	own input lies over its reel, so the keyboard, typing, the form, the Field it is in and the ARIA
	(a group of spinbuttons) are UI SDK's, and the reels are drawn over them. The value is UI SDK's:
	an ISO string ("2026-12-10T09:00", "2026-12-10" or "09:00"), and `onValueChange` runs once a reel
	has come to rest. Flick a reel and it glides on and lands on an entry; drag it past its first or
	last entry and it stretches and comes back; a tap above or below the band turns that entry in;
	the wheel turns it too. The month, the day, the hour and the minute go round; the year and AM/PM
	end. Port of upstream's `glass-date-reel.tsx`: the reels' model and loop are in
	`glass-date-reel/reels.ts`, copied from it.

	The band is not glass: a flat fill, no engine, no picture of the page. Above it, a sharp copy of
	the reels shows what the band holds.

	The motion was measured frame by frame on Arc UI's Date reel (uiarc.dev/components/date-reel):
	its drum (20° a row, a radius of 3.36 rows, a perspective four radii away, opacity cos^1.5), its
	drag (one row per row of arc under the finger), its flick (friction of e^-3t that lands on an
	entry), its settle (a spring of ω 17.5, ζ 1.04), its stretch (`rubberBand`, 3 rows, 0.5) and its
	way in (each reel 70 ms after the last). Only what a recording of its page shows was taken; the
	code is the kit's own (DATE_REEL).
-->
<script lang="ts" module>
	import type { DateInput } from '@ui-sdk/svelte/date-input';
	import type { ComponentProps } from 'svelte';
	import type { GlassDateReelMode } from './glass-date-reel/reels';

	export { DATE_REEL, type GlassDateReelMode } from './glass-date-reel/reels';

	type DateInputProps = ComponentProps<typeof DateInput>;

	export type GlassDateReelProps = {
		/** Which reels: date and time (default), the date alone, or the time alone. */
		mode?: GlassDateReelMode;
		/** The value, as UI SDK's Date Input takes it: `"2026-12-10T09:00"`, `"2026-12-10"` or `"09:00"`. Bind it to control the picker. */
		value?: string | null;
		/** The value it starts with when uncontrolled. Left out, the reels start at now, read in the browser once mounted (the server renders the picker empty). */
		defaultValue?: string | null;
		/** Runs once a reel has come to rest on a new entry, and on every change from the keyboard. */
		onValueChange?: DateInputProps['onValueChange'];
		/** The earliest value (ISO). Also where the year reel begins (default: 100 years back). */
		min?: string;
		/** The latest value (ISO). Also where the year reel ends (default: 20 years ahead). */
		max?: string;
		/** A 12 or 24 hour clock. Defaults to the locale's. */
		hourCycle?: 12 | 24;
		/** The language for the reels' order, month names and AM/PM. Defaults to the page's. */
		locale?: string;
		/** Dates that can't be chosen (UI SDK's matchers). Date modes only. */
		unavailable?: DateInputProps['unavailable'];
		/** Minutes between two entries of the minute reel: 1 (default), 5, 10, 15 or 30. */
		minuteStep?: 1 | 5 | 10 | 15 | 30;
		/** The reels turn in, one after another, the first time the picker is seen. Default `true`. */
		intro?: boolean;
		disabled?: boolean;
		readOnly?: boolean;
		required?: boolean;
		/** Submits the ISO value under this name. */
		name?: string;
		form?: string;
		/** UI SDK's controller (`createDateInputController()`, or `createTimeInputController()` with `mode="time"`), to set the value from elsewhere: the reels turn to it. */
		controller?: { setValue: (value: string | null) => boolean; getValue: () => string | null };
		'aria-label'?: string;
		'aria-labelledby'?: string;
		/** On the picker: its width (it is as wide as its reels by default). */
		class?: string;
	};
</script>

<script lang="ts">
	import { createDateInputController, DateInput as DateInputRoot, type DateInputSegmentData } from '@ui-sdk/svelte/date-input';
	import { createTimeInputController, TimeInput } from '@ui-sdk/svelte/time-input';
	import { untrack } from 'svelte';
	import { createSubscriber } from 'svelte/reactivity';
	import GlassDateReelRow from './glass-date-reel/GlassDateReelRow.svelte';
	import { DATE_REEL, Reels, compose, nowValue, onPageLang } from './glass-date-reel/reels';

	let {
		mode = 'datetime',
		value = $bindable(),
		defaultValue,
		onValueChange,
		min,
		max,
		hourCycle,
		locale,
		unavailable,
		minuteStep = 1,
		intro = true,
		controller,
		class: className = '',
		...rest
	}: GlassDateReelProps = $props();

	const own = $derived.by(() => (mode === 'time' ? createTimeInputController() : createDateInputController()));
	const ctl = $derived(controller ?? own);
	const reels = new Reels();

	// Month names and AM/PM in the page's language; English on the server and until mounted, as UI SDK's segments are.
	// Followed while the picker is on the page, and handed to UI SDK too: it reads the page's language once, when the
	// picker mounts, and its hour cycle (whether there is an AM/PM reel) comes from it.
	let mounted = $state(false);
	$effect(() => {
		mounted = true;
	});
	const pageLang = createSubscriber(onPageLang);
	const names = $derived.by(() => {
		if (!mounted) return locale ?? 'en-US';
		pageLang();
		return locale ?? (document.documentElement.lang || navigator.language);
	});

	// Left without a value, the reels start at now. The server and the browser each have their own now, and their
	// own time zone, so now is read once mounted: both renders start empty, and the picker is made again at now.
	const fromNow = untrack(() => value === undefined && defaultValue === undefined);
	let start = $state(untrack(() => defaultValue));
	$effect(() => {
		if (fromNow) start = nowValue(untrack(() => mode), untrack(() => minuteStep));
	});
	const segmentsRef = { current: [] as DateInputSegmentData[] };
	let root = $state<HTMLDivElement>();
	let introState = $state<'wait' | 'play' | 'done'>(untrack(() => (intro ? 'wait' : 'done')));

	reels.commit = (type, v) => {
		const next = compose(segmentsRef.current, mode, { [type]: v });
		ctl.setValue(next);
	};

	$effect(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		const read = () => (reels.reduced = media.matches);
		read();
		media.addEventListener('change', read);
		return () => {
			media.removeEventListener('change', read);
			reels.stop();
		};
	});

	// The way in: the first time half of it is on screen, each reel turns in from DATE_REEL.intro rows
	// back (a reel that ends comes from its other end), one after another, as it fades in.
	$effect(() => {
		const el = root;
		if (introState !== 'wait' || !el) return;
		const io = new IntersectionObserver(
			(entries) => {
				if (!entries.some((e) => e.isIntersecting)) return;
				io.disconnect();
				let order = 0;
				for (const reel of reels.reels.values()) {
					const { spec } = reel;
					const to = reel.target;
					let from = to - DATE_REEL.intro - order;
					if (!spec.cyclic && from < 0) from = to + DATE_REEL.intro + order < spec.count ? to + DATE_REEL.intro + order : to === 0 ? Math.min(spec.count - 1, 1) : 0;
					reel.pos = from;
					reel.motion = 'glide';
					reel.rate = DATE_REEL.friction;
					reel.wait = order * DATE_REEL.stagger + DATE_REEL.reveal.turn;
					reel.commit = false;
					reels.draw(reel);
					order++;
				}
				introState = 'play';
				reels.wake();
			},
			{ threshold: 0.5 }
		);
		io.observe(el);
		return () => io.disconnect();
	});

	const thisYear = new Date().getFullYear();
	const years = $derived<[number, number]>([min ? Number(min.slice(0, 4)) || thisYear - 100 : thisYear - 100, max ? Number(max.slice(0, 4)) || thisYear + 20 : thisYear + 20]);

	const shared = $derived({
		defaultValue: start,
		onValueChange,
		min,
		max,
		hourCycle,
		locale: names,
		controller: ctl,
		class: 'relative isolate flex',
		...rest
	});
</script>

{#snippet reelRow(state: { segments: DateInputSegmentData[]; disabled: boolean; readOnly: boolean })}
	<GlassDateReelRow segments={state.segments} disabled={state.disabled} readOnly={state.readOnly} {reels} locale={names} step={minuteStep} {years} {mode} {ctl} playing={introState === 'play'} {segmentsRef} />
{/snippet}

<div bind:this={root} data-reel-intro={introState === 'wait' ? '' : undefined} class="relative inline-flex select-none {className}">
	{#key start}
		{#if mode === 'time'}
			<TimeInput {...shared as ComponentProps<typeof TimeInput>} bind:value children={reelRow as never} />
		{:else}
			<DateInputRoot {...shared as DateInputProps} bind:value granularity={mode === 'date' ? 'day' : 'minute'} {unavailable} children={reelRow as never} />
		{/if}
	{/key}
</div>
