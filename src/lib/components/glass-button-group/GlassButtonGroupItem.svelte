<!--
	One action of the group: a plain button that lies in the group's glass. It is an item of the
	toolbar: the arrow keys reach it, and it holds the tab stop when it was focused last. With
	`render` (upstream's `asChild`) it is your own element instead (a link, or a menu's trigger: see
	GlassDropdownMenu); spread `props` on it and render `children` inside it.

	  <GlassButtonGroupItem reveal="Back" onclick={back}>{#snippet children()}<ArrowLeft />{/snippet}</GlassButtonGroupItem>

	A word that is not shown comes in beside the icon under the pointer or the keyboard's focus,
	and goes again after (`reveal`); under a finger it stays a moment. `--glass-open: 1` on the item
	keeps the word shown: `class="sm:[--glass-open:1]"`.
-->
<script lang="ts" module>
	import { ToolbarButton } from '@ui-sdk/svelte/toolbar';
	import type { ComponentProps } from 'svelte';

	export type GlassButtonGroupItemProps = {
		/**
		 * The item's word, for an item that is an icon: under the pointer or with the keyboard's focus
		 * on it the word comes in beside the icon, and goes again after; under a finger it stays a
		 * moment. It is the item's `aria-label` too, unless you give one. `--glass-open: 1` on the
		 * item keeps the word shown: `class="sm:[--glass-open:1]"` is a label where there is room
		 * and an icon that shows its word where there is not. Not with `render`.
		 */
		reveal?: string;
		class?: string;
	} & ComponentProps<typeof ToolbarButton>;
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import GlassSwap from '../../core/GlassSwap.svelte';
	import GlassReveal from '../../core/GlassReveal.svelte';
	import { GLASS_REVEAL, followGlass } from '../../core/glass-layer.svelte';
	import { getBarContext, getGroupContext } from './context';
	import { TOUCH_HOLD, gaps, items, pads } from './styles';

	const { children: content, render, reveal, class: className = '', type = 'button', ...rest }: GlassButtonGroupItemProps = $props();

	const group = getGroupContext();
	const size = $derived(group().size);
	const bar = getBarContext();
	// No fill of its own, under the pointer either: the glass answers for the whole group.
	const classes = $derived(
		`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full ${items[size]} outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:shrink-0`
	);
	// An icon whose word comes in beside it (`reveal`): square at rest, with its padding once open
	// (or wherever the page keeps the word shown, `--glass-open`).
	// The body grows with it and the bodies beside it are pushed along, so their glass follows.
	let open = $state(false);
	let closing = 0;
	$effect(() => () => clearTimeout(closing));
	const opening = $derived(reveal !== undefined && !render);
	const turn = (el: Element, next: boolean, after = 0) => {
		clearTimeout(closing);
		const go = () => {
			open = next;
			followGlass(el.closest('[role="toolbar"]') ?? el.closest('[data-glass-host]') ?? el);
		};
		if (after) closing = window.setTimeout(go, after);
		else go();
	};

	type Event<E> = E & { currentTarget: EventTarget & HTMLButtonElement };
	const reach = $derived.by(() => {
		if (!opening) return rest;
		const { onpointerenter, onpointerleave, onfocus, onblur, style, ...plain } = rest as {
			onpointerenter?: (event: Event<PointerEvent>) => void;
			onpointerleave?: (event: Event<PointerEvent>) => void;
			onfocus?: (event: Event<FocusEvent>) => void;
			onblur?: (event: Event<FocusEvent>) => void;
			style?: string;
			[attribute: string]: unknown;
		};
		return {
			'aria-label': reveal,
			...plain,
			style: `--glass-gap:${gaps[size]}px;${style ? `${style};` : ''}padding-inline:calc(${pads[size]}px * max(var(--glass-open, 0), ${open ? 1 : 0}))`,
			onpointerenter: (event: Event<PointerEvent>) => (onpointerenter?.(event), turn(event.currentTarget, true)),
			// (A finger leaves as it lifts: the word stays a moment, long enough to be read.)
			onpointerleave: (event: Event<PointerEvent>) => (onpointerleave?.(event), turn(event.currentTarget, false, event.pointerType === 'touch' ? TOUCH_HOLD : 0)),
			onfocus: (event: Event<FocusEvent>) => (onfocus?.(event), event.currentTarget.matches(':focus-visible') && turn(event.currentTarget, true)),
			onblur: (event: Event<FocusEvent>) => (onblur?.(event), turn(event.currentTarget, false))
		};
	});
	const shape = $derived(opening ? `transition-[padding] ${GLASS_REVEAL}` : '');
	// (The user's own snippet goes to GlassSwap and GlassReveal, so that a different one counts as a change.)
	const face = $derived(content as Snippet | undefined);
</script>

{#snippet inside()}
	{#if opening}
		<GlassReveal word={reveal ?? ''} shown={open} keep children={face} />
	{:else}
		<GlassSwap children={face} />
	{/if}
{/snippet}

<!-- In a group it is an item of the toolbar: the arrow keys reach it, and it holds the tab stop when it was focused last. A link stays a link. -->
{#if bar}
	<ToolbarButton {render} {type} class="{classes} {shape} {className}" {...reach}>
		{#snippet children()}{@render inside()}{/snippet}
	</ToolbarButton>
{:else if render}
	<!-- On its own, outside any group: your element, with the item's look. -->
	{@render render({ props: { ...rest, class: `${classes} ${className}` }, state: { disabled: false, orientation: 'horizontal' }, children: inside })}
{:else}
	<!-- On its own, outside any group: a plain button. -->
	<button {type} class="{classes} {shape} {className}" {...reach}>
		{@render inside()}
	</button>
{/if}
