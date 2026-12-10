<!--
	An up, down or close button: the kit's own GlassButton, as a 36 px disc. It is there only
	while a card is open: the span around it fades and grows it in, and carries your classes.
-->
<script lang="ts" module>
	import type { GlassButtonProps } from '../GlassButton.svelte';

	/** The up, down and close buttons. `children` replaces the icon. */
	export type GlassAccordionControlProps = GlassButtonProps;
</script>

<script lang="ts">
	import GlassButton from '../GlassButton.svelte';
	import { CONTROL } from './glass-accordion';

	const { children: content, class: className = '', shown, disabled, ...rest }: GlassAccordionControlProps & { shown: boolean } = $props();
</script>

<span data-shown={shown ? '' : undefined} class="{CONTROL} {className}">
	<!-- (Not `disabled` alone: a disabled button drops focus to the page when the last step reaches the end.) -->
	<GlassButton
		data-glass-accordion-control=""
		inert={!shown}
		{disabled}
		focusableWhenDisabled
		pull={false}
		class="size-9! px-0! after:absolute after:-inset-1 [&_svg]:size-5!"
		{...rest}
	>
		{#snippet children(state)}{@render content?.(state)}{/snippet}
	</GlassButton>
</span>
