<!-- Upstream's `ReelRow`: the band, a reel for each editable segment, and the text between segments out of sight. -->
<script lang="ts">
	import type { DateInputSegmentData } from '@ui-sdk/svelte/date-input';
	import GlassDateReelColumn from './GlassDateReelColumn.svelte';
	import GlassDateReelSegment from './GlassDateReelSegment.svelte';
	import { DATE_REEL, index, mod, type GlassDateReelMode, type Reels } from './reels';

	let {
		segments,
		disabled,
		readOnly,
		reels,
		locale,
		step,
		years,
		mode,
		ctl,
		playing,
		segmentsRef
	}: {
		segments: DateInputSegmentData[];
		disabled: boolean;
		readOnly: boolean;
		reels: Reels;
		locale: string | undefined;
		step: number;
		years: [number, number];
		mode: GlassDateReelMode;
		ctl: { setValue: (value: string | null) => boolean };
		playing: boolean;
		segmentsRef: { current: DateInputSegmentData[] };
	} = $props();

	const editable = $derived(segments.filter((s) => s.editable));
	const literals = $derived(segments.filter((s) => !s.editable));
	const height = 2 * DATE_REEL.radius * DATE_REEL.row;

	$effect.pre(() => {
		segmentsRef.current = segments;
	});

	// A value that changed from outside the reels (a key, a typed digit, the controller, a month that
	// shortens the day) turns the reels to it on the spring, the shorter way round, one after another.
	// A key or a typed digit turns them on the spring a release lands on; the controller, on a softer one.
	$effect(() => {
		const list = editable;
		const pace = performance.now() - reels.keyAt < 250 ? DATE_REEL.spring : DATE_REEL.set;
		let order = 0;
		for (const s of list) {
			const reel = reels.reels.get(s.type);
			if (!reel || s.value === null) continue;
			// A value past a reel that ends (a year typed outside its wheel) holds the reel at its end.
			const want = reel.spec.cyclic ? index(reel.spec, s.value) : Math.max(0, Math.min(reel.spec.count - 1, index(reel.spec, s.value)));
			const current = reel.spec.cyclic ? mod(reel.target, reel.spec.count) : reel.target;
			reel.value = s.value;
			if (want === current) continue;
			if (reel.motion === 'drag') continue;
			let to = want;
			if (reel.spec.cyclic) {
				const n = reel.spec.count;
				let d = mod(want - current, n);
				if (d > n / 2) d -= n;
				to = reel.target + d;
			}
			reels.settle(reel, to, { wait: order * DATE_REEL.stagger, pace });
			order++;
		}
	});
</script>

<!-- The band: one flat fill across every reel, behind the entry each one holds. -->
<div
	aria-hidden="true"
	class="pointer-events-none absolute inset-x-0 z-[1] rounded-xl bg-black/[0.05] dark:bg-white/[0.1]"
	style="top: {height / 2 - DATE_REEL.row / 2}px; height: {DATE_REEL.row}px"
></div>
{#each editable as s, i (s.type)}
	<GlassDateReelColumn segment={s} {disabled} {readOnly} order={i} {reels} {locale} {step} {years} {mode} {ctl} {height} {playing} />
{/each}
<!-- The text between segments (slashes, a colon) is UI SDK's and stays out of sight: reels stand side by side. -->
{#each literals as s (s.key)}
	<GlassDateReelSegment {mode} segment={s} class="hidden" />
{/each}
