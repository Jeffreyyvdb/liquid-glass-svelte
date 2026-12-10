<!-- One item: a trigger and the content it opens. `value` names it in the accordion's `value`. -->
<script lang="ts" module>
	import { AccordionItem } from '@ui-sdk/svelte/accordion';
	import type { ComponentProps } from 'svelte';

	export type GlassAccordionItemProps = { class?: string } & ComponentProps<typeof AccordionItem>;
</script>

<script lang="ts">
	import GlassLayer from '../../core/GlassLayer.svelte';
	import { getGlassContext, withLook } from './context';
	import { BLUR, FALLBACK, FROST, OPTICS, PILL, PILLS, ROOM, SLACK, TILE, TILES, TINT } from './glass-accordion';

	const { children: content, class: className = '', style, value, ...rest }: GlassAccordionItemProps = $props();

	const glass = getGlassContext();
</script>

{#if glass()?.variant === 'tiles'}
	<AccordionItem data-glass-host="" data-glass-accordion-item="" class="{TILE} {FALLBACK} {className}" style={withLook(glass()?.look, style)} {value} {...rest}>
		{#snippet children(state)}
			<!-- The glass layer must be the host's first child. -->
			<GlassLayer material="clear" tint={glass()?.tint ?? TINT} blur={glass()?.blur ?? BLUR} swell={false} slack={SLACK} except={TILES} optics={glass()?.optics ?? OPTICS} />
			<!-- A slight shadow, under the glass: an outer box-shadow never paints inside its own box. -->
			<span aria-hidden="true" class="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_1px_2px_rgb(0_0_0/0.05)]" style="z-index:-2"></span>
			{@render content?.(state)}
		{/snippet}
	</AccordionItem>
{:else}
	<AccordionItem role="listitem" data-glass-host="" data-glass-accordion-item={value ?? ''} class="{PILL} {FROST} {className}" style={withLook(glass()?.look, style)} {value} {...rest}>
		{#snippet children(state)}
			<!-- The glass layer must be the host's first child. -->
			<GlassLayer material="clear" tint={glass()?.tint ?? TINT} blur={glass()?.blur ?? BLUR} swell={false} slack={ROOM} except={PILLS} optics={glass()?.optics ?? OPTICS} />
			<!-- A slight shadow, under the glass: an outer box-shadow never paints inside its own box. -->
			<span aria-hidden="true" class="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_1px_2px_rgb(0_0_0/0.05)]" style="z-index:-2"></span>
			<!-- What the pill shows is cut to its shape while it grows. (Not the pill itself: its glass reaches past its edge.) -->
			<div data-glass-accordion-clip="" class="relative size-full overflow-hidden rounded-[inherit]">
				{@render content?.(state)}
			</div>
		{/snippet}
	</AccordionItem>
{/if}
