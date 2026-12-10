<!--
	GlassPopover — a small surface its button unfolds into, right where the button is. The popover
	grows around the button (`over="edge"`: from its edge), thrown a little way by its own weight
	and coming up into place from below (`from="top"`: down from above), then settled. The button
	lets go of its label, its glass gives way to the card and the content fades up and comes into
	focus inside, moving with the glass. The light the press let in grows with it, and its shadow
	goes along. Closing is a calmer motion of its own: the content fades first, the surface slides
	back into the button, slowing as it lands, and the button's label comes back letter by letter
	(GlassPopup with `opening: 'morph'`, `core/glass-popup.svelte.ts`).

	  <GlassPopover>
	    <GlassPopoverTrigger label="Remind me" />
	    <GlassPopoverContent>
	      <GlassPopoverTitle>Remind me</GlassPopoverTitle>
	      <GlassPopoverClose onclick={() => remind('1h')}>In an hour</GlassPopoverClose>
	      <GlassPopoverClose onclick={() => remind('tomorrow')}>Tomorrow morning</GlassPopoverClose>
	    </GlassPopoverContent>
	  </GlassPopover>

	UI SDK owns the behaviour (the top layer, positioning, focus, Escape, the outside press, ARIA);
	the kit's engine owns the material. Without WebGL2 it is a plain frosted panel.
	Port of upstream's `glass-popover.tsx`.
-->
<script lang="ts" module>
	import { Popover } from '@ui-sdk/svelte/popover';
	import type { ComponentProps } from 'svelte';
	import type { GlassTempo } from '../../vendor/engine';

	export type GlassPopoverProps = ComponentProps<typeof Popover> & {
		/**
		 * Which way the popover comes into place. `bottom` (default): the button is thrown up and the
		 * popover comes up from below. `top`: the button is thrown down and it comes down from above.
		 */
		from?: 'top' | 'bottom';
		/** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
		tempo?: GlassTempo;
	};
</script>

<script lang="ts">
	import { createGlassPopup, setGlassPopupContext } from '../../core/glass-popup.svelte';

	let { children, from = 'bottom', tempo, open = $bindable(), ...options }: GlassPopoverProps = $props();

	const popup = createGlassPopup(() => ({ opening: 'morph', from, tempo }));
	setGlassPopupContext(() => popup.current);
</script>

<Popover bind:open {...options}>
	{@render children?.()}
</Popover>
