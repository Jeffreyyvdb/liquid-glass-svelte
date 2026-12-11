<!--
	The glass of previous and next while the two arrive (Arrives): the buttons' own glass, held
	still, over the second of them, with a stand-in for the first as its droplet. Where it stands
	is written by Arrives, from where the buttons are. No glass pictures it: the buttons lie
	right under it.
-->
<script lang="ts">
	import GlassLayer from '../../core/GlassLayer.svelte';
	import type { GlassDroplet } from '../../core/glass-layer.svelte';
	import Chevron from './Chevron.svelte';
	import { rides } from './glass-carousel';

	const { vertical, droplet }: { vertical: boolean; droplet: GlassDroplet } = $props();
</script>

<span
	aria-hidden="true"
	data-glass-host=""
	data-glass-skip=""
	data-glass-carousel-twin=""
	class="pointer-events-none absolute grid place-items-center rounded-full text-neutral-900 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 {vertical
		? '[@container(max-height:420px)]:[&_svg]:size-3.5'
		: '@max-[420px]:[&_svg]:size-3.5'}"
>
	<!-- The glass layer must be the host's first child. -->
	<GlassLayer swell={false} {droplet} />
	<Chevron {vertical} after />
	<span data-glass-drop={vertical ? 'above' : 'beside'} class="absolute grid place-items-center rounded-full" style="scale:var(--glass-drop-size, 1)">
		<span class="grid place-items-center" style={rides()}>
			<Chevron {vertical} after={false} />
		</span>
	</span>
</span>
