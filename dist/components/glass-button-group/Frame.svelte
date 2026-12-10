<!-- Upstream's Frame: the group's element. The toolbar itself, or a group of the toolbar it is nested in. -->
<script lang="ts">
	import { Toolbar, ToolbarGroup, type ToolbarOrientation } from '@ui-sdk/svelte/toolbar';
	import type { Snippet } from 'svelte';
	import { getBarContext, setBarContext } from './context';

	type FrameProps = {
		children?: Snippet;
		orientation?: ToolbarOrientation;
		disabled?: boolean;
		loop?: boolean;
		class?: string;
		[attribute: string]: unknown;
	};

	const { children, orientation, disabled, loop, ...rest }: FrameProps = $props();

	// (Read once: a group does not move in or out of a toolbar.)
	const nested = getBarContext();
	if (!nested) setBarContext();
</script>

{#if nested}
	<ToolbarGroup {disabled} {...rest}>{@render children?.()}</ToolbarGroup>
{:else}
	<Toolbar {orientation} {disabled} {loop} {...rest}>{@render children?.()}</Toolbar>
{/if}
