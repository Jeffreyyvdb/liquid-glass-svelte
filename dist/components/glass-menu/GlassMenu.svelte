<!--
	GlassMenu — a menu its button grows into. The button's glass is the menu: pressed, its outline
	pours towards where the menu lies (below, above or beside it), the label goes, and the items
	show as the glass opens over them. Closing runs the same path back, and a close turned round
	half way carries on from where it is (GlassPopup with `opening: 'grow'`, `core/glass-popup.svelte.ts`).

	  <GlassMenu>
	    <GlassMenuTrigger aria-label="More" class="w-12 px-0"><Ellipsis /></GlassMenuTrigger>
	    <GlassMenuContent align="end">
	      <GlassMenuItem onSelect={save}>Save to library</GlassMenuItem>
	      <GlassMenuCheckboxItem value="pinned" bind:checked={pinned}>Pinned</GlassMenuCheckboxItem>
	      <GlassMenuSeparator />
	      <GlassMenuSub>
	        <GlassMenuSubTrigger>Move to</GlassMenuSubTrigger>
	        <GlassMenuSubContent>
	          <GlassMenuItem>Archive</GlassMenuItem>
	        </GlassMenuSubContent>
	      </GlassMenuSub>
	      <GlassMenuItem destructive onSelect={remove}>Delete</GlassMenuItem>
	    </GlassMenuContent>
	  </GlassMenu>

	Out of a button group: wrap the group and the content, and put the trigger on one of its items
	with the trigger's `render` snippet (upstream's `asChild`). The whole group's glass then grows
	into the menu.

	`side` and `align` on the content say where the menu lies; the glass finds its own way there.
	Groups with a label, checkbox and radio items, shortcuts and submenus are parts of it.
	UI SDK owns the behaviour (keyboard, typeahead, focus, submenus, the top layer, positioning,
	ARIA); the kit's engine owns the material. Without WebGL2 it is a plain frosted list.
	Port of upstream's `glass-menu.tsx`.
-->
<script lang="ts" module>
	import { Menu } from '@ui-sdk/svelte/menu';
	import type { ComponentProps } from 'svelte';
	import type { GlassTempo } from '../../vendor/engine';

	export type GlassMenuProps = ComponentProps<typeof Menu> & {
		/** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
		tempo?: GlassTempo;
	};
</script>

<script lang="ts">
	import { createGlassPopup, setGlassPopupContext } from '../../core/glass-popup.svelte';

	let { children, tempo, open = $bindable(), ...options }: GlassMenuProps = $props();

	const popup = createGlassPopup(() => ({ opening: 'grow', tempo }));
	setGlassPopupContext(() => popup.current);
</script>

<Menu bind:open {...options}>
	{@render children?.()}
</Menu>
