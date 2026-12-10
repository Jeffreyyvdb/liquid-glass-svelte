<!--
	GlassSearch — a search field that looks in several layers at once (apps, files, people: whatever
	you name) and opens into its results, one body of liquid glass throughout.

	  empty, waited on   [ Search          ] (A) (F) (P)   the layers bud off its end as droplets
	  typing             [ no|tes — Apps              ]    they melt back in; the best match completes the text
	  results            [ notes                      ]    the field grows down into the list, and the
	                     | Apps  Files  People        |    layers that answered line up as chips
	                     | Notes                      |

	  <GlassSearch
	    label="Search"
	    placeholder="Search"
	    layers={[
	      { value: 'apps', label: 'Apps', icon: grid, items: [{ value: 'notes', label: 'Notes' }] },
	      { value: 'files', label: 'Files', icon: folder, search: (query, signal) => findFiles(query, signal) },
	    ]}
	    onAction={(item, layer) => open(layer.value, item.value)}
	  />

	Typing looks in every layer and ranks what it finds; a layer with `search` answers when its
	promise settles, and its results join the list then. Press a droplet or a chip and the field
	looks in that layer alone (it shows in the field; Backspace in the empty field lets it go).
	Tab or → takes the completion, Enter runs the highlighted result, Escape empties the field.
	Once a chosen result's `onAction` has settled, the field empties.
	Left empty for `layersAfter` ms under focus or the pointer, the field lets its layers out: up to
	four bud off as droplets, as many as leave the field room to type in (the rest show as chips
	once there are results). Each droplet's icon rides with it and comes into focus as it lands.
	A placeholder that does not fit the field (it is at its narrowest with the droplets out) flows
	through it without end, as a marquee does.
	`arrive` plays the field's arrival when it mounts (out of a blur, a little large): for a field
	that is summoned, in a dialog or on a shortcut.

	A layer's `icon` and a result's `icon` are snippets, and `empty` is text or a snippet.

	UI SDK's Command owns the behaviour (the listbox, the highlight and arrow keys, Enter, the
	announcements, ARIA); the kit's engine owns the material. The field is a surface, droplets
	included: a press lights it where it lands and nothing is pulled. Without WebGL2 it is a plain
	frosted field with round buttons at its end. Port of upstream's `glass-search.tsx`.
-->
<script lang="ts" module>
	import { Command, CommandEmpty, CommandInput, CommandItem, CommandList, createCommandController } from '@ui-sdk/svelte/command';
	import type { Snippet } from 'svelte';
	import { getGlassEngine, stepSpring, type GlassTempo, type Spring } from '../vendor/engine';
	import type { GlassMaterial, GlassOptics } from '../core/glass-layer.svelte';

	export type GlassSearchItem = {
		/** Identifies the result inside its layer. */
		value: string;
		/** The text shown, and what typing is matched against. */
		label: string;
		/** A second, quieter line under the label. */
		description?: string;
		/** Default: its layer's icon. */
		icon?: Snippet;
		/** More words typing matches. */
		keywords?: string[];
		disabled?: boolean;
	};

	export type GlassSearchLayer = {
		value: string;
		/** Names the layer: its droplet's and its chip's accessible name, and the chip's text. */
		label: string;
		icon: Snippet;
		/** Results known up front. Typing ranks them. */
		items?: GlassSearchItem[];
		/**
		 * Results that take a while: called with what was typed, and aborted when it changes. What it
		 * resolves with joins the list when it arrives (it is not filtered again, only ranked).
		 */
		search?: (query: string, signal: AbortSignal) => Promise<GlassSearchItem[]>;
	};

	export type GlassSearchProps = {
		layers: GlassSearchLayer[];
		/** The field's accessible name. */
		label: string;
		placeholder?: string;
		/** Runs when a result is chosen: Enter on the highlighted one, or a press. Return a promise and the result stays pending until it settles; then the field empties. */
		onAction?: (item: GlassSearchItem, layer: GlassSearchLayer) => unknown;
		onQueryChange?: (query: string) => void;
		/** The layer the field looks in alone at first (its `value`). Default: every layer. */
		defaultLayer?: string | null;
		onLayerChange?: (layer: string | null) => void;
		/** How long the empty field waits, under focus or the pointer, before its layers bud off, in ms. Default 2000. */
		layersAfter?: number;
		/** Play the field's arrival when it mounts: it comes in a little large, out of a blur. For a field that is summoned. Default `false`. */
		arrive?: boolean;
		/** Shown when nothing matches (text, or a snippet). */
		empty?: string | Snippet;
		/** The most results listed at once. Default 50. */
		limit?: number;
		/** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the field's own `bg-*` class. */
		material?: GlassMaterial;
		/** Clear glass: how much tint covers the backdrop (0–1, default 0.74). */
		tint?: number;
		/** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 3.5). */
		blur?: number;
		/** Fine-tuning of the glass (see GlassOptics). */
		optics?: GlassOptics;
		/** `quick`: the field grows into its results in 250 ms and shuts in 200 (Emil Kowalski's timings), not about 640 ms and 1.6 s. Default: the page's tempo (`setGlassTempo`), else `default`. */
		tempo?: GlassTempo;
		/** Sizes the field: its width is yours (`w-96`, `w-full max-w-xl`). */
		class?: string;
	};

	// The field is 48 px tall and so are its droplets. The engine draws four droplets at most.
	const HEIGHT = 48;
	const DROPLETS = 4;

	/**
	 * The field's own timing and measures, read on every render (the droplets' motion itself is the
	 * engine's: BUD and SPRINGS.bud* in engine.ts). These values are the look: do not tune them casually.
	 */
	/**
	 * The quick tempo (`tempo="quick"`, GlassTempo in engine.ts): Emil Kowalski's time for a list that
	 * opens. Critically damped, the field is within 2% of its results by 250 ms and shut by 200 (about
	 * 640 ms and 1.6 s by default); the text's room follows the droplets over 250 ms and 200.
	 */
	export const SEARCH_QUICK = {
		opening: { mass: 1, stiffness: 545, damping: 47 },
		closing: { mass: 1, stiffness: 841, damping: 58 },
		rowMs: 250,
		rowBackMs: 200
	};

	export const SEARCH = {
		/** The gap between droplets, and between the field and the first one (px). */
		gap: 8,
		/** The field keeps at least this much of itself (px) when its droplets are out: fewer come out of a narrow one. */
		bodyMin: 120,
		/**
		 * The field growing into its results, and shutting over them: its height rides a spring with
		 * some weight. More `mass` makes it slower to start and to stop (and, past what `damping`
		 * holds, it swings past its place before it settles); more `stiffness` pulls it there harder;
		 * more `damping` calms it. Shutting is the softer of the two, so an emptied field never snaps.
		 */
		opening: { mass: 7, stiffness: 586, damping: 132 },
		closing: { mass: 4, stiffness: 307, damping: 132 },
		/** Typed in while its droplets are out, the field takes them back in first: it opens this much later (ms). */
		meltMs: 91,
		/** The text's own room follows the field's end: over this long as the droplets come out (ms), and this long as they go back in. */
		rowMs: 500,
		rowBackMs: 248,
		/**
		 * A droplet's icon rides with its droplet and comes in as it lands: it begins to show once the
		 * droplet is `iconFrom` of the way out (0–1) and is all there at `iconTo`. On the way it fades
		 * up, grows from its own centre (from `iconScale` × its size) and clears out of `iconBlur` px
		 * of blur. Each droplet has its own way out, so the icons come in order.
		 */
		iconFrom: 0.7,
		iconTo: 0.99,
		iconScale: 0.4,
		iconBlur: 7,
		/** A placeholder too long for the field flows through it at this speed (px a second), its two copies this far apart (px). */
		flowSpeed: 44,
		flowGap: 40,
		/** With `arrive`: the field comes in over this long (ms), from this much larger (×). */
		arriveMs: 149,
		arriveScale: 1.1
	};

	// A flowing placeholder fades out at both ends of its room instead of being cut.
	const FLOW_FADE = 'linear-gradient(to right,transparent,#000 14px,#000 calc(100% - 14px),transparent)';
	const FLOW_MASK = `mask-image:${FLOW_FADE};-webkit-mask-image:${FLOW_FADE}`;

	const ARRIVE_CSS = `
@keyframes glass-search-in{from{opacity:0;scale:var(--glass-search-from,1.1);filter:blur(4px)}}
[data-glass-arrive]{animation:glass-search-in var(--glass-search-ms,149ms) cubic-bezier(.2,.9,.3,1.12)}
@keyframes glass-search-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-arrive]{animation:glass-search-fade .15s ease-out}}
`;

	// The field's own glass, under yours: Button's glass with a frosted face that takes only a
	// quarter of the kit's light (inner shading, the reflection across the top, the caustic), a
	// hairline of dark on its very edge, and vivid colour through it. Inside that hairline its rim is
	// a button's: no line of its own, only the light. The rim
	// keeps its light, which leans towards the pointer as it moves around the field: that is why
	// `light` stays as it is and only the face's shares are turned down. Its shadow is Card's: as
	// soft, as deep and as faint, whatever the field's own height (Card casts its in CSS; here the
	// glass casts it, so it follows the droplets too), and it begins right at the field's edge.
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

	// Letters compare without case or accents (ç = c, İ = i), so "sik" finds "Şikâyet".
	const fold = (text: string) =>
	  text
	    .normalize('NFKD')
	    .replace(/[̀-ͯ]/g, '')
	    .replace(/ı/g, 'i')
	    .toLowerCase();

	/** How well a result answers what was typed: 0 = not at all. The start of the label counts most, then the start of a word, then anywhere, then a keyword. */
	function rank(item: GlassSearchItem, typed: string) {
		if (!typed) return 1;
		const text = fold(item.label);
		if (text.startsWith(typed)) return 5;
		if (text.split(/[\s\-_./]+/).some((word) => word.startsWith(typed))) return 4;
		if (text.includes(typed)) return 3;
		if (item.keywords?.some((word) => fold(word).includes(typed))) return 2;
		return 0;
	}

	type Row = { key: string; item: GlassSearchItem; layer: GlassSearchLayer; score: number };
	type Ref<T> = { current: T };
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { glass, injectGlassCss, useGlassTempo } from '../core/glass-layer.svelte';

	const {
		layers,
		label,
		placeholder,
		onAction,
		onQueryChange,
		defaultLayer = null,
		onLayerChange,
		layersAfter = 2000,
		arrive = false,
		empty = 'No results',
		limit = 50,
		material = 'clear',
		tint = 0.74,
		blur = 3.5,
		optics,
		tempo,
		class: className = ''
	}: GlassSearchProps = $props();

	const { gap: GAP, bodyMin: BODY_MIN, meltMs: MELT_MS } = SEARCH;
	const pageTempo = useGlassTempo(() => tempo);
	const quick = $derived(pageTempo.current === 'quick');
	const time = $derived(quick ? SEARCH_QUICK : SEARCH);
	// Yours over the field's own.
	const glassOptics = $derived<GlassOptics>({ ...OPTICS, ...optics, dark: { ...OPTICS.dark, ...optics?.dark } });
	const controller = createCommandController();
	let query = $state('');
	// svelte-ignore state_referenced_locally: `defaultLayer` only seeds the choice
	let layer = $state<string | null>(defaultLayer);
	const chosen = $derived(layers.find((l) => l.value === layer) ?? null);
	// Looking: something is typed, or one layer is chosen (it lists what it has).
	const active = $derived(query !== '' || chosen !== null);

	const pick = (next: string | null) => {
		layer = next;
		onLayerChange?.(next);
		controller.focus();
	};
	const type = (next: string) => {
		query = next;
		onQueryChange?.(next);
	};

	// Layers that answer later. What one sent last stays listed until its next answer arrives.
	let remote = $state.raw<Record<string, GlassSearchItem[]>>({});
	let waiting = $state(0);
	$effect(() => {
		const asking = { query, layer, active };
		untrack(() => {
			if (!asking.active) {
				remote = {};
				return;
			}
		});
		if (!asking.active) return;
		return untrack(() => {
			const asked = layers.filter((l) => l.search && (!asking.layer || l.value === asking.layer));
			if (!asked.length) return;
			const abort = new AbortController();
			let live = true;
			waiting = asked.length;
			for (const l of asked) {
				Promise.resolve()
					.then(() => l.search!(asking.query, abort.signal))
					.then(
						(items) => live && (remote = { ...remote, [l.value]: items }),
						() => {}
					)
					.finally(() => live && (waiting -= 1));
			}
			return () => {
				live = false;
				abort.abort();
				waiting = 0;
			};
		});
	});

	const found = $derived.by<{ rows: Row[]; answered: Set<GlassSearchLayer> }>(() => {
		if (!active) return { rows: [], answered: new Set() };
		const typed = fold(query.trim());
		const seen = new Set<string>();
		const found: Row[] = [];
		for (const l of layers) {
			if (chosen && l !== chosen) continue;
			const own = (l.items ?? []).map((item) => ({ item, score: rank(item, typed) }));
			// A layer that searched for itself has matched already: its results are only ranked.
			const sent = (remote[l.value] ?? []).map((item) => ({ item, score: Math.max(1, rank(item, typed)) }));
			for (const { item, score } of [...own, ...sent]) {
				const key = `${l.value}:${item.value}`;
				if (score <= 0 || seen.has(key)) continue;
				seen.add(key);
				found.push({ key, item, layer: l, score });
			}
		}
		// The best first; equals keep the layers' order. Every layer that answered is named, also one whose results the limit left out.
		return { rows: found.sort((a, b) => b.score - a.score).slice(0, Math.max(1, limit)), answered: new Set(found.map((row) => row.layer)) };
	});
	const rows = $derived(found.rows);
	const answered = $derived(found.answered);

	// The layers that answered, as chips: a press narrows the search to one.
	const chips = $derived(chosen ? [] : layers.filter((l) => answered.has(l)));
	const top = $derived(rows[0]);
	// The best match completes what is typed, when it begins with it.
	const completion = $derived(
		top && query && query.length < 32 && top.item.label.length > query.length && fold(top.item.label.slice(0, query.length)) === fold(query) ? top.item.label.slice(query.length) : ''
	);

	const loading = $derived(waiting > 0);
	const open = $derived(active && (rows.length > 0 || !loading));
	// Closing, the results stay in the glass until it has shut over them: the edge cuts them, they do not fade.
	// (Upstream sets this state while it renders; here the effect before the DOM does.)
	let leaving = $state(false);
	let was = untrack(() => open);
	$effect.pre(() => {
		const now = open;
		untrack(() => {
			if (was !== now) {
				was = now;
				leaving = !now;
			}
		});
	});
	type Shown = { rows: Row[]; chips: GlassSearchLayer[]; root: boolean };
	let last: Shown | undefined;
	const shown = $derived.by<Shown>(() => {
		const now = { rows, chips, root: !chosen };
		if (open || !last) last = now;
		return open ? now : last;
	});

	// The results' own height: the field grows by it. And the field's width: it decides how many droplets fit.
	let body = $state<HTMLDivElement>();
	let bodyHeight = $state(0);
	let width = $state(0);
	$effect(() => {
		const el = body;
		const host = el?.closest<HTMLElement>('[data-glass-host]');
		if (!el || !host) return;
		const ro = new ResizeObserver(() => {
			bodyHeight = el.offsetHeight;
			width = host.offsetWidth;
		});
		ro.observe(el);
		ro.observe(host);
		return () => ro.disconnect();
	});

	// The layers bud off once the empty field has been waited on, under focus or the pointer.
	let focused = $state(false);
	let hovered = $state(false);
	let rested = $state(false);
	// As many droplets as leave the field room to type in; fewer than two are none (the chips still name every layer).
	const fit = $derived(Math.min(DROPLETS, Math.floor((width - BODY_MIN) / (HEIGHT + GAP))));
	const droplets = $derived(layers.length > 1 && fit > 1 ? layers.slice(0, fit) : []);
	const waitable = $derived((focused || hovered) && !active && droplets.length > 0);
	$effect(() => {
		const on = waitable;
		const after = layersAfter;
		if (!on) {
			rested = false;
			return;
		}
		const id = setTimeout(() => (rested = true), Math.max(0, after));
		return () => clearTimeout(id);
	});
	const apart = $derived(waitable && rested);
	const room = $derived(droplets.length * (HEIGHT + GAP));
	// How far an icon is into focus (0–1 once clamped), from how far out its droplet is.
	const focus = `(var(--glass-drop-out, 1) - ${SEARCH.iconFrom}) / ${Math.max(0.01, SEARCH.iconTo - SEARCH.iconFrom)}`;
	// The droplets on their way back in: the body is still short of its end, so the field waits for it before it opens.
	let melting = $state(false);
	let wasApart = untrack(() => apart);
	$effect.pre(() => {
		const now = apart;
		untrack(() => {
			if (wasApart !== now) {
				wasApart = now;
				melting = !now;
			}
		});
	});
	$effect(() => {
		if (!melting) return;
		const id = setTimeout(() => (melting = false), MELT_MS);
		return () => clearTimeout(id);
	});

	// The field's height rides a spring (SEARCH.opening / SEARCH.closing): it grows into its
	// results once the droplets are back in, and shuts over them. Written straight to the host,
	// frame by frame, on the engine's frame (before the glass draws, so the glass has the host's
	// size of that same frame); the glass follows the host's size. Once shut, the results it kept
	// are let go. Open, a new count of results (typing) gives the field its new height at once: a
	// key is pressed many times, and the field would glide under every one of them.
	let host = $state<HTMLDivElement>();
	let clip = $state<HTMLDivElement>();
	const tall: Ref<Spring> = { current: { x: HEIGHT, v: 0 } };
	const goal = $derived(HEIGHT + (open && !melting ? bodyHeight : 0));
	/** The body of upstream's height effect, unchanged from `const el` down: `host`, `clip` and `tall` are its refs. */
	function buildHeight(
		{ goal, open, time }: { goal: number; open: boolean; time: typeof SEARCH | typeof SEARCH_QUICK },
		{ host, clip, tall }: { host: Ref<HTMLElement | undefined>; clip: Ref<HTMLElement | undefined>; tall: Ref<Spring> }
	) {
		const el = host.current;
		const inside = clip.current;
		if (!el || !inside) return;
		const spring = tall.current;
		const land = () => {
			spring.x = goal;
			spring.v = 0;
			el.style.height = inside.style.height = `${goal}px`;
			el.dispatchEvent(new Event('glass-measure'));
			if (!open) leaving = false;
		};
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return land();
		// Already open and at rest, or open and the results are gone: the new height at once.
		const growing = Math.abs(spring.v) > 0.5;
		if (open && !growing && spring.x > HEIGHT + 0.5) return land();
		const advance = (dt: number) => {
			const { mass, stiffness, damping } = open ? time.opening : time.closing;
			const m = Math.max(0.05, mass);
			const k = Math.max(1, stiffness);
			const moving = stepSpring(spring, goal, { omega: Math.sqrt(k / m), zeta: Math.max(0.05, damping) / (2 * Math.sqrt(k * m)) }, Math.min(dt, 1 / 30));
			// What cuts the results stays a frame behind the host, so they never show past the glass
			// on a frame the glass is late for.
			inside.style.height = el.style.height;
			// A swing past the shut field is held just short of it: the field never thins to a line.
			el.style.height = `${Math.max(HEIGHT * 0.85, spring.x).toFixed(2)}px`;
			el.dispatchEvent(new Event('glass-measure'));
			if (!moving) land();
			return moving;
		};
		let done = false;
		const engine = getGlassEngine();
		if (engine) {
			const release = engine.drive((dt) => !done && advance(dt));
			return () => {
				done = true;
				release();
			};
		}
		// Without the engine (no WebGL2: a plain field), on frames of its own.
		let raf = 0;
		let last = 0;
		const tick = (now: number) => {
			const dt = last ? (now - last) / 1000 : 1 / 60;
			last = now;
			if (advance(dt)) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}
	$effect(() => {
		const build = { goal, open, time };
		const refs = { host: { current: host }, clip: { current: clip }, tall };
		return untrack(() => buildHeight(build, refs));
	});

	// The placeholder is the field's own text (not the input's), so one too long for the field can
	// flow through it: measured against the room the text has, which narrows as the droplets come out.
	let room2 = $state<HTMLDivElement>();
	let sizer = $state<HTMLSpanElement>();
	let flow = $state(0);
	$effect(() => {
		const box = room2;
		const text = sizer;
		if (!box || !text) return;
		const measure = () => (flow = text.offsetWidth > box.clientWidth + 0.5 ? text.offsetWidth : 0);
		const ro = new ResizeObserver(measure);
		ro.observe(box);
		ro.observe(text);
		return () => ro.disconnect();
	});

	// The arrival's CSS is the page's, once.
	$effect.pre(() => {
		if (arrive) injectGlassCss('liquid-glass-search', ARRIVE_CSS);
	});

	const onKeyDown = (e: KeyboardEvent & { currentTarget: EventTarget & HTMLInputElement }) => {
		const input = e.currentTarget;
		const atEnd = input.selectionStart === query.length && input.selectionEnd === query.length;
		if (completion && top && ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'ArrowRight' && atEnd))) {
			e.preventDefault();
			type(top.item.label);
		} else if (e.key === 'Backspace' && !query && chosen) {
			e.preventDefault();
			pick(null);
		} else if (e.key === 'Escape' && (query || chosen)) {
			e.preventDefault();
			if (query) type('');
			else pick(null);
		}
	};

	// A press on the field's own glass (not on a button or a result) goes to the text.
	const onPointerDown = (e: PointerEvent) => {
		if (e.target instanceof Element && e.target.closest('button, input, [role="option"]')) return;
		e.preventDefault();
		controller.focus();
	};

	const rowClass =
		'flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-1.5 outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-current/10 data-[pending]:opacity-60';
</script>

{#snippet line(row: Row, rootList: boolean)}
	{@const icon = row.item.icon ?? row.layer.icon}
	<span aria-hidden="true" class="grid size-7 shrink-0 place-items-center [&_svg]:size-5">
		{@render icon()}
	</span>
	<span class="min-w-0 flex-1">
		<span class="block truncate text-[15px] leading-5 font-medium">{row.item.label}</span>
		{#if row.item.description}<span class="block truncate text-xs leading-4 opacity-60">{row.item.description}</span>{/if}
	</span>
	{#if rootList}<span class="shrink-0 pr-1 text-xs opacity-50">{row.layer.label}</span>{/if}
{/snippet}

<Command
	{controller}
	{query}
	onQueryChange={type}
	filter={false}
	status={loading ? 'loading' : 'idle'}
	onAction={(value: string) => {
		const row = rows.find((r) => r.key === value);
		if (!row) return;
		const result = onAction?.(row.item, row.layer);
		// The result is found: the field empties once its action has settled (a failed one keeps the text).
		Promise.resolve(result).then(
			() => type(''),
			() => {}
		);
		return result;
	}}
	onfocusin={() => (focused = true)}
	onfocusout={(e: FocusEvent & { currentTarget: HTMLElement }) => !e.currentTarget.contains(e.relatedTarget as Node | null) && (focused = false)}
	onpointerenter={(e: PointerEvent) => e.pointerType === 'mouse' && (hovered = true)}
	onpointerleave={() => (hovered = false)}
	data-glass-arrive={arrive ? '' : undefined}
	style={arrive ? `--glass-search-from: ${SEARCH.arriveScale}; --glass-search-ms: ${SEARCH.arriveMs}ms` : undefined}
	class="relative h-12 w-80 max-w-full {open || leaving ? 'z-20' : ''} {className}"
>
	<!-- svelte-ignore a11y_no_static_element_interactions: a press on the glass hands focus to the field's input, which is the keyboard's way in -->
	<div
		bind:this={host}
		data-glass-host=""
		data-state={open ? 'open' : 'closed'}
		onpointerdown={onPointerDown}
		class="group/glass absolute inset-x-0 top-0 h-12 cursor-text rounded-[24px] text-[16px] {fallback[material]}"
		{@attach glass(() => ({ material, tint, blur, swell: false, droplet: apart ? 'apart' : 'merged', restHeight: HEIGHT, optics: glassOptics }))}
	>
		<!-- The glass layer is the host's first child (put there by the attachment). It is shaded for the field's height, however far it has opened. -->
		<div bind:this={clip} class="absolute inset-x-0 top-0 h-12 overflow-hidden rounded-[inherit]">
			<div
				class="flex h-12 items-center gap-2.5 pl-4 transition-[padding] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
				style="padding-right: {apart ? room + 8 : 14}px; transition-duration: {apart ? time.rowMs : time.rowBackMs}ms"
			>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-[18px] shrink-0 opacity-60">
					<circle cx="11" cy="11" r="7" />
					<path d="m20 20-3.5-3.5" />
				</svg>
				{#if chosen}
					<button
						type="button"
						aria-label={chosen.label}
						aria-pressed="true"
						onclick={() => pick(null)}
						class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-current/10 pr-2.5 pl-2 text-[13px] font-medium outline-none select-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-3.5 [&_svg]:shrink-0"
					>
						{@render chosen.icon()}
						{chosen.label}
					</button>
				{/if}
				<div bind:this={room2} class="relative h-full min-w-0 flex-1">
					<CommandInput
						aria-label={label}
						{placeholder}
						onkeydown={onKeyDown}
						autocomplete="off"
						autocorrect="off"
						spellcheck={false}
						enterkeyhint="search"
						class="relative h-full w-full bg-transparent font-medium outline-none placeholder:text-transparent"
					>
						<!-- Command is an inline list, open at all times to itself: the field says what the glass shows. -->
						{#snippet render({ props })}<input {...props} aria-expanded={open} />{/snippet}
					</CommandInput>
					<!-- The placeholder, drawn here: still while it fits, flowing without end (two copies, sliding by one) while it does not. -->
					{#if placeholder}
						<span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre text-current/50" style={flow && !query ? FLOW_MASK : undefined}>
							<span bind:this={sizer} class="invisible absolute">
								{placeholder}
							</span>
							{#if query}{:else if flow}
								<span data-glass-marquee="" class="flex w-max" style="--glass-marquee-duration: {((flow + SEARCH.flowGap) / Math.max(1, SEARCH.flowSpeed)).toFixed(2)}s">
									{#each [0, 1] as half (half)}
										<span style="padding-right: {SEARCH.flowGap}px">
											{placeholder}
										</span>
									{/each}
								</span>
							{:else}
								{placeholder}
							{/if}
						</span>
					{/if}
					{#if completion && top}
						<span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center overflow-hidden font-medium whitespace-pre">
							<span class="invisible">{query}</span>
							<span class="rounded-[5px] bg-current/15">{completion}</span>
							<span class="truncate font-normal opacity-50"> — {top.layer.label}</span>
						</span>
					{/if}
				</div>
				<!-- The best match's icon, at the field's end once the field has it back. -->
				{#if open && top && !melting}
					{#key top.key}
						{@const icon = top.item.icon ?? top.layer.icon}
						<span aria-hidden="true" class="grid size-6 shrink-0 place-items-center [&_svg]:size-5">
							{@render icon()}
						</span>
					{/key}
				{/if}
			</div>
			<div bind:this={body}>
				{#if open || leaving}<div aria-hidden="true" class="mx-4 h-px bg-current/10"></div>{/if}
				{#if (open || leaving) && shown.chips.length > 1}
					<div class="flex gap-1.5 overflow-x-auto px-3 pt-2.5 [scrollbar-width:none]">
						{#each shown.chips as l (l.value)}
							<button
								type="button"
								data-glass-pick=""
								aria-pressed="false"
								tabindex={open ? 0 : -1}
								onclick={() => pick(l.value)}
								class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-current/10 pr-2.5 pl-2 text-[13px] font-medium whitespace-nowrap outline-none select-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-3.5 [&_svg]:shrink-0"
							>
								{@render l.icon()}
								{l.label}
							</button>
						{/each}
					</div>
				{/if}
				<CommandList class="max-h-[min(20rem,60vh)] overflow-y-auto overscroll-contain outline-none {open && rows.length ? 'p-1.5' : ''}">
					{#if open}
						{#each rows as row (row.key)}
							<CommandItem value={row.key} label={row.item.label} disabled={row.item.disabled} data-glass-item="" class={rowClass}>
								{@render line(row, shown.root)}
							</CommandItem>
						{/each}
					{/if}
				</CommandList>
				<!-- Shut over: the same rows as a picture, out of the keyboard's and the reader's way. -->
				{#if leaving && shown.rows.length > 0}
					<div aria-hidden="true" class="max-h-[min(20rem,60vh)] overflow-hidden p-1.5">
						{#each shown.rows as row, i (row.key)}
							<div data-highlighted={i === 0 ? '' : undefined} class={rowClass}>
								{@render line(row, shown.root)}
							</div>
						{/each}
					</div>
				{/if}
				{#if open && !loading && rows.length === 0}
					<CommandEmpty class="px-4 py-6 text-center text-sm opacity-60">
						{#if typeof empty === 'function'}{@render empty()}{:else}{empty}{/if}
					</CommandEmpty>
				{/if}
			</div>
		</div>
		<!-- The layers, as droplets at the field's end. The glass draws them (they are the host's
			`data-glass-drop` children) and tells each button where its droplet is: the button
			rides with it, and its icon fades up, grows from its centre and clears as the droplet lands. -->
		{#each droplets as l, i (l.value)}
			<button
				type="button"
				data-glass-drop=""
				aria-label={l.label}
				title={l.label}
				aria-pressed="false"
				aria-hidden={!apart || undefined}
				tabindex={apart ? 0 : -1}
				onclick={() => pick(l.value)}
				style="right: {(droplets.length - 1 - i) * (HEIGHT + GAP)}px; translate: var(--glass-drop-x, 0px) 0; scale: var(--glass-drop-size, 1)"
				class="absolute top-0 grid size-12 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-5 {apart ? '' : 'pointer-events-none [[data-glass-host]:not([data-glass-ready])_&]:opacity-0'}"
			>
				<!-- Without the glass nothing tells the button where it is: it is simply shown or not. -->
				<span aria-hidden="true" data-glass-fallback="" class="absolute inset-0 -z-10 rounded-full border border-black/10 bg-white/70 backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70"></span>
				<span
					aria-hidden="true"
					class="grid place-items-center"
					style="opacity: clamp(0, {focus}, 1); scale: calc({SEARCH.iconScale} + {1 - SEARCH.iconScale} * clamp(0, {focus}, 1)); filter: blur(calc((1 - clamp(0, {focus}, 1)) * {SEARCH.iconBlur}px))"
				>
					{@render l.icon()}
				</span>
			</button>
		{/each}
	</div>
</Command>
