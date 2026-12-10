<!--
	GlassSelect — a select whose list is one body of liquid glass with its trigger: it swells out
	of the whole button, holds on by a neck that thins and snaps, and closes by the same motion
	played backwards (GlassPopup, `core/glass-popup.svelte.ts`).

	  <GlassSelect label="Role" placeholder="Pick a role" options={[{ value: 'admin', label: 'Admin' }]} />

	UI SDK owns the behaviour (keyboard, typeahead, focus, the top layer, positioning, ARIA); the
	kit's engine owns the material. Without WebGL2 it is a plain frosted list. `label` and an
	option's `label` are text or a snippet. Bind `value`, or read the change in `onValueChange`.
	Port of upstream's `glass-select.tsx`.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { GlassTempo } from '../../vendor/engine';

	export type GlassSelectOption = { value: string; label: string | number | Snippet; disabled?: boolean };

	export type GlassSelectProps = {
		label: string | number | Snippet;
		options: GlassSelectOption[];
		/** The chosen option's value, `null` for none. Left out, the select keeps its own. */
		value?: string | null;
		defaultValue?: string | null;
		onValueChange?: (value: string | null) => void;
		placeholder?: string;
		disabled?: boolean;
		name?: string;
		/** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
		tempo?: GlassTempo;
		class?: string;
	};
</script>

<script lang="ts">
	import { Select, SelectContent, SelectItem, SelectLabel, SelectList, SelectTrigger, SelectValue } from '@ui-sdk/svelte/select';
	import GlassPopupAnchor from '../../core/GlassPopupAnchor.svelte';
	import GlassPopupSurface from '../../core/GlassPopupSurface.svelte';
	import { createGlassPopup } from '../../core/glass-popup.svelte';

	let {
		label,
		options,
		value = $bindable(),
		defaultValue,
		onValueChange,
		placeholder,
		disabled,
		name,
		tempo,
		class: className = ''
	}: GlassSelectProps = $props();

	const popup = createGlassPopup(() => ({ matchWidth: true, tempo }));
	// With the options as data, the trigger shows the chosen label before the list has ever opened (and on the server), and the keyboard reaches every option. A snippet label has no text to hand over, so that option goes by its value.
	const items = $derived(options.map((o) => ({ value: o.value, label: typeof o.label === 'function' ? String(o.value) : String(o.label), disabled: o.disabled })));
</script>

{#snippet content(part: string | number | Snippet)}
	{#if typeof part === 'function'}{@render part()}{:else}{part}{/if}
{/snippet}

<Select
	{items}
	bind:value
	{defaultValue}
	onValueChange={(next: unknown) => onValueChange?.((next as string | null) ?? null)}
	{placeholder}
	{disabled}
	{name}
>
	<div class="flex w-64 flex-col gap-2 {className}">
		<SelectLabel class="text-sm font-medium text-neutral-900 dark:text-white">{@render content(label)}</SelectLabel>
		<SelectTrigger
			data-glass-host=""
			class="flex h-12 w-full cursor-pointer items-center justify-between rounded-full border border-black/10 bg-white/60 pr-4 pl-5 text-[15px] font-medium text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
		>
			<GlassPopupAnchor popup={popup.current} />
			<SelectValue />
			<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4 shrink-0 opacity-60">
				<path d="m6 9 6 6 6-6" />
			</svg>
		</SelectTrigger>
	</div>
	<SelectContent
		data-glass-popup=""
		data-glass-skip=""
		sideOffset={12}
		class="rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
	>
		<GlassPopupSurface popup={popup.current} />
		<SelectList class="max-h-72 overflow-y-auto rounded-[18px] outline-none">
			{#each options as o, i (o.value)}
				<SelectItem
					value={o.value}
					disabled={o.disabled}
					style="--glass-i: {i}"
					class="relative flex h-10 cursor-pointer items-center rounded-2xl px-3.5 font-medium outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12"
				>
					{@render content(o.label)}
				</SelectItem>
			{/each}
		</SelectList>
	</SelectContent>
</Select>
