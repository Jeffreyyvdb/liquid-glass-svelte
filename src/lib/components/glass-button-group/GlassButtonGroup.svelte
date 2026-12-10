<!--
	GlassButtonGroup — related actions in one body of liquid glass. The buttons share a single
	lens: point at any of them and the whole body swells, press one and it grows.

	  <GlassButtonGroup aria-label="Message">
	    <GlassButtonGroupItem>Archive</GlassButtonGroupItem>
	    <GlassButtonGroupItem>Report</GlassButtonGroupItem>
	    <GlassButtonGroupSeparator />
	    <GlassButtonGroupItem aria-label="More">{#snippet children()}<Ellipsis />{/snippet}</GlassButtonGroupItem>
	  </GlassButtonGroup>

	Groups in a group keep some actions together and some apart: the outer group only spaces them,
	and says so with `groups` (upstream finds its groups among its children, which a snippet cannot
	be searched for).

	  <GlassButtonGroup groups aria-label="Message">
	    <GlassButtonGroup><GlassButtonGroupItem aria-label="Back">…</GlassButtonGroupItem></GlassButtonGroup>
	    <GlassButtonGroup>…Archive, Report…</GlassButtonGroup>
	  </GlassButtonGroup>

	An item that is an icon can show its word under the pointer or the keyboard's focus: give it
	the word (`reveal`). The icon stays, the word comes in beside it and the body grows with it.

	The glass is Button's. It is tinted white unless you colour it with a `bg-*` class of your
	own (`class="bg-blue-600 text-white"`); `material="clear"` bends the page behind it instead.
	The items are plain buttons with no glass of their own: do not put a GlassButton inside.
	The group is a toolbar: one tab stop for all of it, the arrow keys (Home and End too) move
	between its items, and a group nested in it is a `group` of the same toolbar. UI SDK owns
	that (the roving focus, disabled items that stay reachable, ARIA); the kit's engine owns the
	glass. Inside a GlassDropdownMenu the group is the menu's anchor.
	Port of upstream's `glass-button-group.tsx`.
-->
<script lang="ts" module>
	import { Toolbar } from '@ui-sdk/svelte/toolbar';
	import type { ComponentProps, Snippet } from 'svelte';
	import type { GlassTempo } from '../../vendor/engine';
	import type { GlassMaterial } from '../../core/glass-layer.svelte';
	import type { GlassButtonGroupOrientation, GlassButtonGroupSize } from './context';

	export type GlassButtonGroupProps = {
		children?: Snippet;
		/** This group holds groups of its own: it draws no glass and only spaces them (side by side, or stacked). */
		groups?: boolean;
		/** Side by side (default) or stacked. */
		orientation?: GlassButtonGroupOrientation;
		/** Height of a horizontal group: 32, 40 or 48 px. Its items follow. */
		size?: GlassButtonGroupSize;
		/** Glass look. Default `tinted`: white, or the colour of your own `bg-*` class. `clear` bends the page behind it. */
		material?: GlassMaterial;
		/** Clear glass: how much tint covers the backdrop (0–1). */
		tint?: number;
		/** Stops every item from being used. They stay reachable with the arrow keys, so the group keeps its tab stop. */
		disabled?: boolean;
		/** Whether the arrow keys wrap from the last item to the first (default true). Set on the outermost group. */
		loop?: boolean;
		/** `quick`: a label or an icon that changes comes in over 250 ms instead of about 400 (Emil Kowalski's timings). Default: the page's tempo (`setGlassTempo`), else `default`. Set on the outermost group. */
		tempo?: GlassTempo;
		class?: string;
	} & ComponentProps<typeof Toolbar>;
</script>

<script lang="ts">
	import GlassLayer from '../../core/GlassLayer.svelte';
	import GlassPopupAnchor from '../../core/GlassPopupAnchor.svelte';
	import { getGlassPopupContext } from '../../core/glass-popup.svelte';
	import Frame from './Frame.svelte';
	import { setGroupContext } from './context';
	import { STACKED, WHITE, bodies, fallback } from './styles';

	const {
		children: content,
		groups = false,
		orientation = 'horizontal',
		size = 'md',
		material = 'tinted',
		tint,
		disabled,
		loop,
		tempo,
		class: className = '',
		...rest
	}: GlassButtonGroupProps = $props();

	const vertical = $derived(orientation === 'vertical');
	// Under a GlassDropdownMenu the group is the menu's anchor: the list swells out of its body.
	const popup = getGlassPopupContext();
	setGroupContext(() => ({ size, vertical }));

	const white = $derived(material === 'tinted' && !/(^|\s)!?bg-/.test(className) ? WHITE : '');
	// Any `rounded-*` class of your own replaces the group's corners.
	const corners = $derived(/(^|\s)!?rounded-/.test(className) ? '' : vertical ? bodies[size].stacked : 'rounded-full');
</script>

<!-- A group of groups is only a row (or a stack) with space between them: each inner group is its own body of glass, so some actions sit together and some apart. -->
{#if groups}
	<Frame
		{orientation}
		{disabled}
		{loop}
		data-glass-tempo={tempo}
		class="inline-flex shrink-0 gap-2 {vertical ? 'flex-col items-stretch' : 'items-center'} {className}"
		{...rest}
	>
		{@render content?.()}
	</Frame>
{:else}
	<Frame
		{orientation}
		{disabled}
		{loop}
		data-glass-host=""
		data-glass-tempo={tempo}
		data-glass-fill={popup && material === 'tinted' ? '' : undefined}
		class="inline-flex shrink-0 {vertical ? 'flex-col items-stretch' : 'items-center'} {corners} {bodies[size]
			.pad} font-semibold whitespace-nowrap select-none {fallback[material]} {white} {className}"
		{...rest}
	>
		<!-- The glass layer must be the host's first child. -->
		{#if popup}
			<GlassPopupAnchor popup={popup.popup} />
		{:else}
			<GlassLayer {material} {tint} optics={vertical ? STACKED : undefined} />
		{/if}
		{@render content?.()}
	</Frame>
{/if}
