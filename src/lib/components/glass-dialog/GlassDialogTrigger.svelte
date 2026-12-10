<!--
	The button that opens the dialog: a GlassButton, with its props. With `render` (upstream's
	`asChild`) it is your own element instead (a GlassButtonGroupItem). Outside the dialog,
	connect it with `controller`.
-->
<script lang="ts" module>
	import { DialogTrigger } from '@ui-sdk/svelte/dialog';
	import type { ComponentProps } from 'svelte';
	import type { GlassButtonProps } from '../GlassButton.svelte';

	export type GlassDialogTriggerProps = {
		class?: string;
	} & Pick<GlassButtonProps, 'material' | 'size' | 'icon' | 'iconPosition' | 'tint' | 'pull'> &
		ComponentProps<typeof DialogTrigger>;

	/** What a `render` snippet of the trigger is handed. */
	type Rendered = Parameters<NonNullable<ComponentProps<typeof DialogTrigger>['render']>>[0];
</script>

<script lang="ts">
	import GlassButton from '../GlassButton.svelte';

	const { children: content, render, class: className, material, size, icon, iconPosition, tint, pull, ...rest }: GlassDialogTriggerProps = $props();
</script>

{#snippet button({ props, state, children }: Rendered)}
	<GlassButton {...props} {material} {size} {icon} {iconPosition} {tint} {pull} class={className}>
		{@render children?.(state)}
	</GlassButton>
{/snippet}

<DialogTrigger render={render ?? button} {...rest}>
	{#snippet children(state)}{@render content?.(state)}{/snippet}
</DialogTrigger>
