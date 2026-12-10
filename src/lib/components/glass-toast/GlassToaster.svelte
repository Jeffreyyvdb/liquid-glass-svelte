<!--
	GlassToaster — news that arrives on the page. The page leans in towards the place the toast
	is about to stand, the toast comes up out of it, and a ripple runs out as the page lets go
	(glass-gather.ts). Toasts pile up behind the newest one. Press the pile and it opens into a
	list under a header of two glass buttons: one shows less (the list folds back into the pile),
	one clears it. Each toast is swiped away, closed from its corner, or leaves by itself.

	  <GlassToaster />                                   // once, near the root of your app

	  toast('Event created')                             // from anywhere
	  toast.success('Changes saved', { description: 'Friday at 10:00' })
	  toast('Message archived', { action: { label: 'Undo', onAction: restore } })
	  toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: 'Could not save' })

	A toast shows its type's icon, its title, its description, its action and a close button in
	its corner. For a toast of your own (an avatar, a second line), render it yourself:

	  <GlassToaster>
	    {#snippet children(item)}
	      <GlassToast>
	        {#snippet icon()}<Avatar user={item.data} />{/snippet}
	        <GlassToastTitle />
	        <GlassToastDescription />
	        <GlassToastAction />
	      </GlassToast>
	    {/snippet}
	  </GlassToaster>

	`side` and `align` place the stack (top end by default), `maxVisible` is how many show at once,
	`title` names the open list, `labels` puts its buttons' words in the page's language, `expanded`
	keeps it a list, and `gather={false}` leaves the page still as a toast arrives. `createToaster()`
	makes a second queue for a second `<GlassToaster toaster={…}>`.
	UI SDK owns the behaviour (the queue and its timers, the top layer, the stack's measures, the
	swipe, F6 and Escape, the announcements); the kit's engine owns the material: the glass of
	every surface that opens over the page.
	Without WebGL2 it is a plain frosted panel and the page stays still.
	Port of upstream's `glass-toast.tsx`.
-->
<script lang="ts" module>
	import type { GlassOptics } from '../../core/glass-layer.svelte';
	import type { ToastContent, ToastData, ToastItem, ToastRegionProps } from '@ui-sdk/svelte/toast';
	import type { Snippet } from 'svelte';

	export type GlassToasterProps = {
		/** Renders each toast, with `GlassToast` and its parts. Left out, every toast is a `GlassToast` with its icon, title, description, cancel button and action. */
		children?: Snippet<[ToastData<ToastContent>, ToastItem<ToastContent>]>;
		/** The page leans in towards a toast as it arrives, and ripples as it lets go (default `true`). `false` leaves the page still. */
		gather?: boolean;
		/** How far the stack keeps from the edges of the screen, in px (default 16). */
		offset?: number;
		/** A name for the list, shown at the start of its header while the stack is open (Notifications, an app's name). Left out, the header is its two buttons alone. */
		title?: ToastContent;
		/** The words on the header's buttons, in the page's language (default `{ less: 'Show less', clear: 'Clear' }`). */
		labels?: { less?: string; clear?: string };
		/** The toasts' glass: how much tint covers the page (0–1, default 0.6: white on a light page, black on a dark one). */
		tint?: number;
		/** The toasts' glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
		blur?: number;
		/** Fine-tuning of the toasts' glass, merged over their own. */
		optics?: GlassOptics;
		/** Classes for the region: `w-[min(22.5rem,calc(100vw-2rem))]` by default. */
		class?: string;
	} & Pick<ToastRegionProps, 'toaster' | 'side' | 'align' | 'maxVisible' | 'expanded' | 'shortcut' | 'pendingAnnouncement' | 'container' | 'aria-label'>;
</script>

<script lang="ts">
	import { ToastRegion, toast as pageToaster } from '@ui-sdk/svelte/toast';
	import { untrack } from 'svelte';
	import GlassToast from './GlassToast.svelte';
	import GlassToastAction from './GlassToastAction.svelte';
	import GlassToastClose from './GlassToastClose.svelte';
	import GlassToastDescription from './GlassToastDescription.svelte';
	import GlassToastHead from './GlassToastHead.svelte';
	import GlassToastTitle from './GlassToastTitle.svelte';
	import { setGlassContext } from './context';
	import { BLUR, DARK, GAP, HEAD, OPTICS, ROW, TINT, createFollow, createOneStand } from './glass-toast.svelte';

	// What the region hands its `render` snippet: UI SDK passes `children` (the list of toasts) too, and its types leave it out.
	type Rendered = Parameters<NonNullable<ToastRegionProps['render']>>[0] & { children?: Snippet<[Rendered['state']]> };

	let {
		children,
		gather = true,
		offset = 16,
		title,
		labels,
		tint = TINT,
		blur = BLUR,
		optics,
		class: className = '',
		side = 'top',
		align = 'end',
		expanded = false,
		toaster,
		...rest
	}: GlassToasterProps = $props();

	const moved = createFollow();
	createOneStand(
		() => toaster ?? pageToaster,
		() => `${side} ${align}`
	);
	// The stack is a pile until it is pressed, then a list until it is told to show less.
	let listed = $state(false);
	let region = $state.raw<HTMLElement | null>(null);
	// How many toasts there are, those on their way out included, and how many of them are staying.
	let count = $state(0);
	let staying = $state(0);
	const open = $derived(expanded || (listed && count > 1));
	// What the stack measured while it had a header to show (two toasts or more that stay): the
	// header of a list at the bottom stands on the list, and stays up there while the list goes.
	let held = $state.raw({ stack: 0, count: 1 });
	// The list's own children, counted as they come, begin to leave and go.
	$effect(() => {
		const element = region;
		const list = element?.querySelector('[data-slot="toast-list"]');
		if (!element || !list) return;
		return untrack(() => {
			const read = () => {
				const stay = list.querySelectorAll(':scope > :not([data-ending-style])').length;
				count = list.children.length;
				staying = stay;
				const stack = parseFloat(element.style.getPropertyValue('--toast-stack-height'));
				if (stay > 1 && stack > 0 && Number(element.style.getPropertyValue('--toast-count')) === stay) held = { stack, count: stay };
			};
			read();
			const watch = new MutationObserver(read);
			watch.observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-ending-style'] });
			// (UI SDK writes the stack's measures on the region.)
			watch.observe(element, { attributes: true, attributeFilter: ['style'] });
			return () => watch.disconnect();
		});
	});
	// A list of one is a toast: it closes by itself. Not before the others have gone, though: a
	// list that folded while its toasts were leaving threw them at the edge as they faded.
	$effect(() => {
		if (count < 2) listed = false;
	});
	// The header goes with the toasts it is about, and is kept for as long as it takes to fade.
	let kept = $state(false);
	$effect(() => {
		if (count > 1) return void (kept = true);
		const timer = window.setTimeout(() => (kept = false), 320);
		return () => clearTimeout(timer);
	});
	// Yours over the toast's own; a line colour or opacity of yours applies to dark glass too.
	// (`moved` does the same for as long as the toaster lives.)
	const glass = $derived({
		tint,
		blur,
		side,
		gather,
		moved,
		seen: (element: HTMLElement) => (region = element),
		optics: {
			...OPTICS,
			...optics,
			dark: { ...DARK, ...(optics?.borderColor ? { borderColor: optics.borderColor } : null), ...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null), ...optics?.dark }
		}
	});
	setGlassContext(() => glass);
	// A press on the pile opens it: on a toast, not on one of its buttons, and not at the end of a swipe.
	let down = { x: 0, y: 0 };
	const press = (event: MouseEvent) => {
		if (open || count < 2) return;
		if ((event.target as Element).closest('button, a, input, textarea, select')) return;
		if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) return;
		listed = true;
	};
	// So does the keyboard's focus coming into it (F6, Tab): the toasts behind the newest can then be reached.
	// (`onfocusin`: React's `onFocus` bubbles from what takes the focus, as `focusin` does.)
	const focus = (event: FocusEvent) => {
		if (!open && count > 1 && (event.target as Element).matches(':focus-visible')) listed = true;
	};
	const head = $derived(open && count > 1);
	const headed = $derived(head && staying > 1);
	// The header of a list at the bottom: above the list, a gap over its newest toast. It follows the
	// list as toasts come and go, and keeps the last place it had once there is no list to head.
	const lift = $derived(
		side === 'bottom'
			? headed
				? `calc(-1 * (var(--toast-stack-height, 0px) + (var(--toast-count, 1) - 1) * ${GAP}px + ${HEAD - ROW}px))`
				: `${-(held.stack + (held.count - 1) * GAP + HEAD - ROW)}px`
			: undefined
	);
	// Where the region stands. Written here, not left to the stylesheet: it is a popover, and the
	// browser's own rule for one (`inset: 0; margin: auto`) would otherwise centre it.
	const edge = $derived(`${Math.max(0, offset)}px`);
	const place = $derived<Record<string, string | number>>({
		inset: 'auto',
		[side]: side === 'top' ? `calc(env(safe-area-inset-top, 0px) + ${edge})` : `calc(var(--keyboard-inset, 0px) + env(safe-area-inset-bottom, 0px) + ${edge})`,
		...(align === 'center' ? { left: '50%', translate: '-50% 0' } : align === 'start' ? { 'inset-inline-start': `calc(env(safe-area-inset-left, 0px) + ${edge})` } : { 'inset-inline-end': `calc(env(safe-area-inset-right, 0px) + ${edge})` }),
		'--glass-toast-gap': `${GAP}px`,
		// A pile (0) or a list (1), the room the list's header takes, and whether the toasts behind the newest have their corner buttons.
		'--glass-toast-open': open ? 1 : 0,
		'--glass-toast-head': head ? `${HEAD}px` : '0px',
		'--glass-toast-behind': open ? 'visible' : 'hidden',
		// The look before the glass draws reads these (FALLBACK).
		'--glass-toast-tint': `${Math.min(1, Math.max(0, tint)) * 100}%`,
		'--glass-toast-blur': `${Math.max(0, blur)}px`
	});
</script>

<!-- What a toast says when the toaster is not given a toast of its own. -->
{#snippet standard(item: ToastData<ToastContent>)}
	<GlassToast>
		<div class="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
			<GlassToastTitle />
			<GlassToastDescription />
		</div>
		{#if item.cancel}
			<GlassToastClose action={item.cancel.onCancel}>{#if typeof item.cancel.label === 'function'}{@render item.cancel.label()}{:else}{item.cancel.label}{/if}</GlassToastClose>
		{/if}
		<GlassToastAction />
	</GlassToast>
{/snippet}

<!-- No glass pictures the toasts: they stand over the page, and they move. -->
<!-- (`contain: layout`: what reaches past the region, a toast as it lands a little larger than its size or one swiped off to the side, is paint and no part of the page's width. iOS would otherwise let the page be dragged sideways for as long as it does.) -->
<!-- (`interpolate-size: numeric-only`: UI SDK measures a toast by setting its height to `auto` for a moment and reading it. On a page that sets `interpolate-size: allow-keywords`, the toast's height transition would run towards `auto` from the height it has, and what is read is where it starts: a toast behind the newest, which is as tall as the newest in a pile, was measured as tall as the newest, and stood cut to that height in the open list.) -->
<ToastRegion
	data-glass-skip=""
	data-listed={open ? '' : undefined}
	{toaster}
	{side}
	{align}
	expanded={open}
	style={Object.entries(place)
		.map(([name, value]) => `${name}:${value}`)
		.join(';')}
	onpointerdown={(event: PointerEvent) => (down = { x: event.clientX, y: event.clientY })}
	onclick={press}
	onfocusin={focus}
	class="group/toaster m-0 h-(--toast-front-height) [contain:layout] [-webkit-tap-highlight-color:transparent] [interpolate-size:numeric-only] w-[min(22.5rem,calc(100vw-2rem))] overflow-visible border-0 bg-transparent p-0 text-inherit data-[listed]:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*var(--glass-toast-gap)+var(--glass-toast-head))] {className}"
	children={children ?? standard}
	{...rest}
>
	<!-- The list's header stands in the region itself, so the pointer on it is still on the stack: the toasts' timers wait. (Upstream portals it into the region; here the region's own element renders it, after the list.) -->
	{#snippet render({ props, state, children: list }: Rendered)}
		<section {...props}>
			{@render list?.(state)}
			{#if region && (count > 1 || kept)}
				<GlassToastHead
					shown={headed}
					{side}
					{lift}
					{title}
					less={expanded ? undefined : (labels?.less ?? 'Show less')}
					clear={labels?.clear ?? 'Clear'}
					{moved}
					onLess={() => (listed = false)}
					onClear={() => (toaster ?? pageToaster).dismiss()}
				/>
			{/if}
		</section>
	{/snippet}
</ToastRegion>
