<!--
	The pane, in the middle of the page (of its frame with `inline`), and the dim behind it.
	28rem wide at most (20rem for an alert); it is never a scroll box itself (the glass is drawn a
	little past its edge), so long content scrolls in an element of its own inside
	(`min-h-0 overflow-y-auto`).
-->
<script lang="ts" module>
	import { DialogBackdrop, DialogContent } from '@ui-sdk/svelte/dialog';
	import type { ComponentProps } from 'svelte';
	import type { Without } from '../../core/without';
	import type { GlassCardProps } from '../GlassCard.svelte';

	export type GlassDialogContentProps = {
		class?: string;
		/** How dark the page goes behind the dialog, 0–1 (default 0.3). `0` leaves it as it is, and so does `modal={false}`. */
		dim?: number;
		/** The pane's glass: how much tint covers the page (0–1, default 0.6: white on a light page, black on a dark one). */
		tint?: number;
		/** The pane's glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
		blur?: number;
	} & Pick<GlassCardProps, 'optics'> &
		// The pane is the glass card, so the element it renders is not yours to choose.
		Without<ComponentProps<typeof DialogContent>, 'render'>;
</script>

<script lang="ts">
	import type { GlassOptics } from '../../core/glass-layer.svelte';
	import GlassCard from '../GlassCard.svelte';
	import { getGlassDialogContext } from './context';
	import { BLUR, DIM, MOTION, PANE, PANE_DARK, PANE_LAYOUT, TINT, WIDTH } from './shared';

	const { children: content, class: className = '', dim = DIM, tint = TINT, blur = BLUR, optics, inline = false, onkeydown, ...rest }: GlassDialogContentProps = $props();

	const dialog = getGlassDialogContext();
	// Yours over the pane's own; a line colour or opacity of yours applies to dark glass too.
	const glassOptics = $derived<GlassOptics>({
		...PANE,
		...optics,
		dark: { ...PANE_DARK, ...(optics?.borderColor ? { borderColor: optics.borderColor } : null), ...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null), ...optics?.dark }
	});
	const place = $derived(inline ? 'absolute z-50' : 'fixed');
	const within = $derived(inline ? 'max-h-[calc(100%-2rem)]' : 'max-h-[calc(100dvh-2rem)]');
</script>

{#if dialog.modal !== false && dim > 0}
	<!-- The glass pictures the page as it is, not its dim. -->
	<DialogBackdrop
		data-glass-skip=""
		class="{place} inset-0 m-0 size-auto border-0 bg-black/(--glass-dialog-dim) p-0 transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[starting-style]:opacity-0"
		style="--glass-dialog-dim: {Math.min(1, dim) * 100}%"
	/>
{/if}
<DialogContent
	data-glass-skip=""
	{inline}
	onkeydown={(event) => {
		// Command-Period cancels, as it does an alert on Apple platforms: it is Escape.
		if (event.metaKey && event.key === '.') {
			event.preventDefault();
			event.currentTarget.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
		}
		onkeydown?.(event);
	}}
	{...rest}
>
	{#snippet render({ props, state, children })}
		<GlassCard
			{tint}
			{blur}
			optics={glassOptics}
			{...props}
			class="group/glass {place} inset-0 m-auto flex h-fit {within} {WIDTH[dialog.alert ? 'alert' : 'dialog']} {PANE_LAYOUT} overflow-visible! text-[15px] outline-none {MOTION} {className}"
		>
			{@render children?.(state)}
		</GlassCard>
	{/snippet}
	{#snippet children(state)}
		<!-- A deeper shadow than a card's, under it: the pane stands off the page. -->
		<span aria-hidden="true" class="pointer-events-none absolute inset-0 -z-[3] rounded-[inherit] shadow-[0_28px_70px_rgb(0_0_0/0.16)]"></span>
		{@render content?.(state)}
	{/snippet}
</DialogContent>
