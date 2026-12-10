<!--
	GlassAccordion — a list of glass pills that each open into a card. Press a pill and it grows,
	in width and height together, into a card that holds its content, while the other pills make
	room. Its label leaves at once; the content arrives once the card has room for it. Up and down
	buttons step from card to card without closing one, and a close button, or Escape, hands the
	card back to its pill.

	  <GlassAccordion>
	    <GlassAccordionPrevious />
	    <GlassAccordionNext />
	    <GlassAccordionList>
	      <GlassAccordionItem value="salah">
	        <GlassAccordionTrigger>Salah</GlassAccordionTrigger>
	        <GlassAccordionContent>Five prayers a day, facing the Kaaba.</GlassAccordionContent>
	      </GlassAccordionItem>
	      <GlassAccordionItem value="sawm">…</GlassAccordionItem>
	    </GlassAccordionList>
	    <GlassAccordionClose />
	  </GlassAccordion>

	The buttons are yours to place, with classes (they show only while a card is open); leave them
	out and Escape, or another pill, still closes a card. `value` (`bind:value`) and `onValueChange`
	say which card is open, to show something beside the list that goes with it.

	`variant="tiles"` is the other accordion: a block of glass tiles that lie against each other
	and part to let one open, for questions and answers. Its items are the accordion's own
	children, with no list and no buttons, and pressing an open tile closes it:

	  <GlassAccordion variant="tiles" defaultValue={['hours']}>
	    <GlassAccordionItem value="hours">
	      <GlassAccordionTrigger>When does the fast begin and end?</GlassAccordionTrigger>
	      <GlassAccordionContent>From dawn until sunset.</GlassAccordionContent>
	    </GlassAccordionItem>
	  </GlassAccordion>

	One item is open at a time unless `multiple` is set; `collapsible={false}` keeps one open.
	Both wear the glass of everything that opens over the page (Dialog's pane): they frost and
	bend the page behind them, so put the accordion over something.
	UI SDK owns the behaviour (the open items, the keyboard, headings, ARIA, find in page); the
	kit's engine owns the material. Without WebGL2 the pills and the tiles are plain frosted panels.
	Port of upstream's `glass-accordion.tsx`.
-->
<script lang="ts" module>
	import { Accordion } from '@ui-sdk/svelte/accordion';
	import type { ComponentProps } from 'svelte';
	import type { GlassOptics } from '../../core/glass-layer.svelte';
	import type { GlassTempo } from '../../vendor/engine';
	import type { GlassAccordionVariant } from './glass-accordion';

	export type GlassAccordionProps = {
		/** `pills` (default): pills that each open into a card. `tiles`: a block of tiles that part to let one open. */
		variant?: GlassAccordionVariant;
		/** Tiles: whether the height goes a little past its size before it settles (default true). `false`: it settles without a bounce. */
		bounce?: boolean;
		/** `quick`: a pill grows into its card in 300 ms and shrinks in 250, tiles part and close in 250 with a subtler bounce (Emil Kowalski's timings), not 450 ms and about 650. Default: the page's tempo (`setGlassTempo`), else `default`. */
		tempo?: GlassTempo;
		/** The glass: how much tint covers the page (0–1, default 0.6: white on a light page, black on a dark one). */
		tint?: number;
		/** The glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
		blur?: number;
		/** Fine-tuning of the glass: tint colour, the rim line, frost mix, bend. Merged over the accordion's own. */
		optics?: GlassOptics;
		class?: string;
	} & ComponentProps<typeof Accordion>;
</script>

<script lang="ts">
	import { createAccordionController } from '@ui-sdk/svelte/accordion';
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { useGlassTempo } from '../../core/glass-layer.svelte';
	import GlassAccordionSteps from './GlassAccordionSteps.svelte';
	import { setGlassContext } from './context';
	import { BLUR, DAMPING, DARK, OPTICS, STIFFNESS, TILES_QUICK, TINT, bindPills, bindTiles, type Entry } from './glass-accordion';

	let {
		children: content,
		class: className = '',
		variant = 'pills',
		bounce = true,
		tint = TINT,
		blur = BLUR,
		optics,
		tempo,
		controller: given,
		onkeydown,
		value = $bindable(),
		...options
	}: GlassAccordionProps = $props();

	const quick = useGlassTempo(() => tempo);
	// (Read on every frame: a change of tempo or bounce takes effect at once.)
	const feel = $derived(
		quick.current === 'quick'
			? { k: TILES_QUICK.stiffness, c: bounce ? TILES_QUICK.bounce : TILES_QUICK.flat }
			: { k: STIFFNESS, c: bounce ? DAMPING.bounce : DAMPING.flat }
	);
	let entries = $state.raw<Entry[]>([]);
	// What drives the items, once the accordion is in the page: the tiles' springs, or the pills' tweens.
	const tiles: Attachment<HTMLElement> = (root) => untrack(() => bindTiles(root, () => feel));
	const pills: Attachment<HTMLElement> = (root) =>
		untrack(() =>
			bindPills(
				root,
				(items) => (entries = items),
				() => quick.current === 'quick'
			)
		);
	// The up, down and close buttons open and close through a controller: yours, or the accordion's own.
	const own = createAccordionController();
	const controller = $derived(given ?? own);
	// Yours over the accordion's own; a line colour or opacity of yours applies to dark glass too.
	const glass = $derived({
		variant,
		quick: quick.current === 'quick',
		tint,
		blur,
		optics: {
			...OPTICS,
			...optics,
			dark: {
				...DARK,
				tint,
				...(optics?.borderColor ? { borderColor: optics.borderColor } : null),
				...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null),
				...optics?.dark
			}
		},
		look: `--glass-accordion-tint:${Math.min(1, Math.max(0, tint)) * 100}%;--glass-accordion-blur:${Math.max(0, blur)}px`
	});
	setGlassContext(() => glass);

	// Escape hands the open card back to its pill. (Focus follows: see `bindPills`.)
	const escape = (event: KeyboardEvent & { currentTarget: EventTarget & HTMLDivElement }) => {
		onkeydown?.(event);
		if (event.key !== 'Escape' || event.defaultPrevented || !controller.getValue().length) return;
		if (controller.closeAll()) event.preventDefault();
	};
</script>

{#if variant === 'tiles'}
	<Accordion bind:value class="flex w-full flex-col {className}" controller={given} {onkeydown} {...options} {@attach tiles}>
		{#snippet children(state)}{@render content?.(state)}{/snippet}
	</Accordion>
{:else}
	<Accordion bind:value data-glass-accordion="" class="@container relative isolate w-full {className}" {controller} onkeydown={escape} {...options} {@attach pills}>
		{#snippet children(state)}
			<GlassAccordionSteps {state} {controller} {entries}>
				{@render content?.(state)}
			</GlassAccordionSteps>
		{/snippet}
	</Accordion>
{/if}
