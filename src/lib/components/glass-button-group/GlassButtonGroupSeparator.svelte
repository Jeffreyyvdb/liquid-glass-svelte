<!-- A hairline between two items. It turns with the group. -->
<script lang="ts">
	import { ToolbarSeparator } from '@ui-sdk/svelte/toolbar';
	import { getBarContext, getGroupContext } from './context';
	import { rules } from './styles';

	const { class: className = '' }: { class?: string } = $props();

	const group = getGroupContext();
	const bar = getBarContext();
	const vertical = $derived(group().vertical);
	const size = $derived(group().size);
	const classes = $derived(`shrink-0 bg-current opacity-20 ${vertical ? 'mx-2.5 my-0.5 h-px' : `mx-0.5 ${rules[size]} w-px`} ${className}`);
</script>

{#snippet line(props: Record<string, unknown> = {})}
	<span {...props} role="separator" aria-orientation={vertical ? 'horizontal' : 'vertical'} class={classes}></span>
{/snippet}

{#if bar}
	<ToolbarSeparator>
		{#snippet render({ props })}{@render line(props)}{/snippet}
	</ToolbarSeparator>
{:else}
	{@render line()}
{/if}
