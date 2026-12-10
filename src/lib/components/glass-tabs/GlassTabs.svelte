<!--
	GlassTabs — a segmented control whose selection slides as a liquid glass lens.

	  let view = $state('week');
	  <GlassTabs
	    aria-label="Range"
	    bind:value={view}
	    options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
	  />

	Behaviour comes from UI SDK's segmented control: a radiogroup with one tab stop, arrow keys that
	move the selection, and a hidden radio per option so `name` submits with a form. Colours come from
	the classes below: change `highlightClass` to recolour the lens. An option's `label` is text or
	a snippet, its `icon` a snippet. Port of upstream's `glass-tabs.tsx`.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type GlassTabOption<T extends string> = {
		value: T;
		label?: string | number | Snippet | null;
		icon?: Snippet;
		'aria-label'?: string;
	};

	export type GlassTabsProps<T extends string> = {
		options: readonly GlassTabOption<T>[];
		/** The selected value, `null` for none. Bind it, or read the change in `onValueChange`. */
		value?: T | null;
		onValueChange?: (value: T) => void;
		'aria-label': string;
		/** Side by side (default) or stacked. */
		orientation?: 'horizontal' | 'vertical';
		/** Submits the selected value under this name with the form around it. */
		name?: string;
		size?: 'sm' | 'md' | 'lg';
		/** Classes of the selected (resting) pill; its background colour is the lens colour. */
		highlightClass?: string;
		class?: string;
	};

	const sizes = {
		sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
		md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
		lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4'
	};

	// Outer corners concentric with the pill items (`item half-height + p-1`).
	const stacked = {
		sm: 'rounded-[18px]',
		md: 'rounded-[20px]',
		lg: 'rounded-[24px]'
	};
</script>

<script lang="ts" generics="T extends string">
	import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/svelte/segmented-control';
	import { glassLens } from '../../core/glass-lens.svelte';

	let {
		options,
		value = $bindable(null),
		onValueChange,
		orientation = 'horizontal',
		name,
		size = 'md',
		highlightClass = 'bg-white dark:bg-neutral-700',
		class: className = '',
		'aria-label': ariaLabel
	}: GlassTabsProps<T> = $props();

	const vertical = $derived(orientation === 'vertical');
	const corners = $derived(/(^|\s)!?rounded-/.test(className) ? '' : vertical ? stacked[size] : 'rounded-full');
</script>

{#snippet content(part: string | number | Snippet)}
	{#if typeof part === 'function'}{@render part()}{:else}{part}{/if}
{/snippet}

<!-- The lens is the container's first child, put there by the attachment. -->
<SegmentedControl
	aria-label={ariaLabel}
	bind:value
	onValueChange={(next) => {
		if (next !== null) onValueChange?.(next);
	}}
	{orientation}
	{name}
	class="relative isolate inline-flex {vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 {corners} bg-black/[0.05] p-1 dark:bg-white/[0.08] {className}"
	{@attach glassLens(() => ({ value, orientation }))}
>
	{#each options as o (o.value)}
		{@const selected = o.value === value}
		<SegmentedControlItem
			value={o.value}
			aria-label={o['aria-label']}
			class="relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 {sizes[size]} {selected
				? 'text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400'
				: 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'}"
		>
			{#if selected}
				<span aria-hidden="true" data-glass-highlight="" class="absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 {highlightClass}"></span>
			{/if}
			{#if o.icon}<span class="relative z-20 flex">{@render o.icon()}</span>{/if}
			{#if o.label !== undefined && o.label !== null && o.label !== ''}<span class="relative z-20">{@render content(o.label)}</span>{/if}
		</SegmentedControlItem>
	{/each}
</SegmentedControl>
