<!--
	GlassDropdownMenu — a menu of actions that is one body of liquid glass with the control that
	opens it: the list swells out of the control, holds on by a neck that thins and snaps, and
	closes by the same motion played backwards (GlassPopup, `core/glass-popup.svelte.ts`).

	  <GlassDropdownMenu>
	    <GlassDropdownMenuTrigger label="Options" />
	    <GlassDropdownMenuContent>
	      <GlassDropdownMenuItem onSelect={rename}>Rename</GlassDropdownMenuItem>
	      <GlassDropdownMenuSeparator />
	      <GlassDropdownMenuItem destructive onSelect={remove}>Delete</GlassDropdownMenuItem>
	    </GlassDropdownMenuContent>
	  </GlassDropdownMenu>

	Out of a button group: wrap the group and the content, and put the trigger on one of its items
	with the trigger's `render` snippet (upstream's `asChild`). The whole group is then the anchor,
	and the list takes its colour.

	UI SDK owns the behaviour (keyboard, typeahead, focus, the top layer, positioning, ARIA); the
	kit's engine owns the material. Without WebGL2 it is a plain frosted list.
	Port of upstream's `glass-dropdown-menu.tsx`.
-->
<script lang="ts" module>
	import { Menu } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';
	import type { GlassTempo } from '../../vendor/engine';

	export type GlassDropdownMenuProps = ComponentProps<typeof Menu> & {
		/**
		 * The control itself unfolds into the menu (Popover's opening). `center`: the menu lies around
		 * it. `edge`: from the control's own edge, growing away from it. Left out, the list swells out
		 * of the control on a neck.
		 */
		over?: 'center' | 'edge';
		/**
		 * With `over`: which way the menu comes into place. `top` (default): the control is thrown down
		 * and the menu comes down from above. `bottom`: the other way up.
		 */
		from?: 'top' | 'bottom';
		/** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
		tempo?: GlassTempo;
	};
</script>

<script lang="ts">
	import { createGlassPopup, setGlassPopupContext } from '../../core/glass-popup.svelte';
	import { setOverContext } from './context';

	let { children, over, from = 'top', tempo, open = $bindable(), ...options }: GlassDropdownMenuProps = $props();

	const popup = createGlassPopup(() => ({ opening: over ? 'morph' : 'stretch', from, tempo }));
	setOverContext(() => over);
	setGlassPopupContext(() => popup.current);
</script>

<Menu bind:open {...options}>
	{@render children?.()}
</Menu>
