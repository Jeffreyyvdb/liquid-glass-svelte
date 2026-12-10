<!-- One toast: a pane of glass in the stack. Inside a `GlassToaster` only. -->
<script lang="ts" module>
	import { Toast } from '@ui-sdk/svelte/toast';
	import type { ComponentProps, Snippet } from 'svelte';

	export type GlassToastProps = {
		/** What stands before the text, in place of the type's icon (an avatar, an app's mark). `null`: nothing. */
		icon?: Snippet | null;
		/** Classes for the toast: `rounded-[22px]` by default. */
		class?: string;
	} & ComponentProps<typeof Toast>;
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import GlassLayer from '../../core/GlassLayer.svelte';
	import GlassToastAction from './GlassToastAction.svelte';
	import GlassToastCorner from './GlassToastCorner.svelte';
	import GlassToastDescription from './GlassToastDescription.svelte';
	import GlassToastTitle from './GlassToastTitle.svelte';
	import GlassToastTypeIcon from './GlassToastTypeIcon.svelte';
	import { getGlassContext } from './context';
	import { FALLBACK, FROM_BOTTOM, FROM_TOP, MOTION, PLACE, SLACK, bindToast } from './glass-toast.svelte';

	const { children: content, icon, class: className = '', ...rest }: GlassToastProps = $props();

	const glass = getGlassContext();
	if (!glass) throw new Error('GlassToast must be used inside <GlassToaster>.');
	let inner = $state<HTMLDivElement>();
	let arriving = $state(true);
	const side = $derived(glass().side);

	// Once, as the toast arrives (the effect's dependency list upstream is empty): `glass` is read as it is then.
	$effect(() => {
		void inner;
		return untrack(() => bindToast({ current: inner }, glass(), (value) => (arriving = value)));
	});

	// Rounded unless you bring your own corners (the stylesheet's order, not the class order, would otherwise decide which one wins).
	const corners = $derived(/(^|\s)!?rounded-/.test(className) ? '' : 'rounded-[22px]');
</script>

<Toast
	data-glass-host=""
	data-glass-toast=""
	data-arriving={arriving ? '' : undefined}
	class="group/toast {side === 'top' ? FROM_TOP : FROM_BOTTOM} {PLACE} {MOTION} {corners} {FALLBACK} text-sm outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] {className}"
	{...rest}
>
	{#snippet children(state)}
		<!-- The glass layer must be the host's first child. -->
		<GlassLayer material="clear" tint={glass().tint} blur={glass().blur} swell={false} slack={SLACK} optics={glass().optics} />
		<!-- A soft shadow under the glass: the toast stands off the page. An outer box-shadow never paints inside its own box. -->
		<span aria-hidden="true" class="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_10px_30px_rgb(0_0_0/0.1)]" style="z-index:-2"></span>
		<!-- What the toast says. It is cut to the toast's height: a toast behind the newest is as tall as the newest, and says nothing until the pile is opened into a list. (It goes quiet a moment late: by then the newer toast has come up over it.) As the toast goes it blurs away, and the blur begins a fifth of the way in: one that grew from nothing would be under a pixel on its first frame, which WebKit draws badly on an element that is also cut. -->
		<div
			bind:this={inner}
			class="flex h-full items-center gap-3 overflow-hidden rounded-[inherit] py-3 pr-3 pl-4 transition-opacity duration-200 group-[:not([data-front])]/toast:opacity-(--glass-toast-open) group-[:not([data-front])]/toast:[transition-delay:calc((1-var(--glass-toast-open))*300ms)] motion-safe:group-data-[ending-style]/toast:[filter:blur(var(--glass-toast-leave-blur,10px))] motion-safe:group-data-[ending-style]/toast:[transition:filter_var(--glass-toast-leave,.15s)_linear(0.2,0.55,0.8,0.93,1)]"
		>
			<!-- The icon, the text and the buttons, side by side. -->
			{#if icon === undefined}<GlassToastTypeIcon />{:else if icon}{@render icon()}{/if}
			{#if content}
				{@render content(state)}
			{:else}
				<div class="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
					<GlassToastTitle />
					<GlassToastDescription />
				</div>
				<GlassToastAction />
			{/if}
		</div>
		<GlassToastCorner />
	{/snippet}
</Toast>
