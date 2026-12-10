<!-- The popover, around its button (`over="edge"`: from its edge) and centred on it unless `align` says otherwise. Its children are yours. Pass `sideOffset` to place it yourself. -->
<script lang="ts" module>
	import { PopoverContent } from '@ui-sdk/svelte/popover';
	import type { ComponentProps } from 'svelte';

	export type GlassPopoverContentProps = {
		class?: string;
		/**
		 * Where the popover lies over its button. `center` (default): around it, the button in its
		 * middle. `edge`: from the button's own edge, growing away from it (see `side`).
		 */
		over?: 'center' | 'edge';
		/** With `over="edge"`: which way the popover grows from its button, down (`bottom`) or up (`top`). It flips when there is no room. */
		side?: 'top' | 'bottom';
	} & ComponentProps<typeof PopoverContent>;
</script>

<script lang="ts">
	import GlassPopupReset from '../../core/GlassPopupReset.svelte';
	import GlassPopupSurface from '../../core/GlassPopupSurface.svelte';
	import { OVER_CENTER, OVER_EDGE, getGlassPopupContext } from '../../core/glass-popup.svelte';

	// The popover lies over its button, whatever the button's height: UI SDK keeps that height on the
	// content (`--anchor-height`). Edge on edge, it is pulled back by all of it, from whichever side
	// it landed on. Centred, by half of it and then by half of its own height. Always with a
	// transform: UI SDK places the box as if it had none, while a margin it would take for its own
	// error and undo the moment the button moves (a hover's swell), a button's height off.
	const OVER = {
		center: OVER_CENTER,
		edge: OVER_EDGE
	};

	const { children: content, class: className = '', over = 'center', side = 'bottom', align = 'center', sideOffset, ...rest }: GlassPopoverContentProps = $props();

	const context = getGlassPopupContext();
</script>

<PopoverContent
	data-glass-popup=""
	data-glass-skip=""
	side={over === 'center' ? 'bottom' : side}
	{align}
	sideOffset={sideOffset ?? 0}
	class="group/glass w-72 max-w-[calc(100vw-1rem)] rounded-[26px] p-4 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 {sideOffset === undefined ? OVER[over] : ''} {className}"
	{...rest}
>
	{#snippet children(state)}
		{#if context}<GlassPopupSurface popup={context.popup} />{/if}
		<!-- A group or a menu of your own inside the popover is not this popover's anchor. -->
		<GlassPopupReset>
			<div data-glass-list="" class="flex flex-col gap-3">
				{@render content?.(state)}
			</div>
		</GlassPopupReset>
	{/snippet}
</PopoverContent>
