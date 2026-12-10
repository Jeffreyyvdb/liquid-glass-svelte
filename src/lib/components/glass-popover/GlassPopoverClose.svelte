<!-- A button that closes the popover; `onclick` runs as it does. -->
<script lang="ts" module>
	import { PopoverClose } from '@ui-sdk/svelte/popover';
	import type { ComponentProps } from 'svelte';

	export type GlassPopoverCloseProps = {
		/** `quiet`: a soft button in the popover's own tone. `solid`: the main action. */
		variant?: 'quiet' | 'solid';
		class?: string;
	} & ComponentProps<typeof PopoverClose>;
</script>

<script lang="ts">
	const { variant = 'quiet', class: className = '', ...rest }: GlassPopoverCloseProps = $props();

	const look = $derived(
		variant === 'solid'
			? 'bg-neutral-900 text-white hover:bg-neutral-800 group-data-[glass-tone=dark]/glass:bg-white group-data-[glass-tone=dark]/glass:text-neutral-900 group-data-[glass-tone=dark]/glass:hover:bg-neutral-200'
			: 'bg-current/10 hover:bg-current/15'
	);
</script>

<!-- A press lights the surface where it lands, as a choice in a menu does. -->
<PopoverClose
	data-glass-pick=""
	class="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:size-4 [&_svg]:shrink-0 {look} {className}"
	{...rest}
/>
