<script lang="ts">
	import { GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionList, GlassAccordionTrigger } from '#lib';

	let { variant = 'pills' }: { variant?: 'pills' | 'tiles' } = $props();
</script>

<GlassAccordion {variant} value={['b']}>
	{#if variant === 'tiles'}
		<GlassAccordionItem value="a">
			<GlassAccordionTrigger>Frost</GlassAccordionTrigger>
			<GlassAccordionContent>Blurred.</GlassAccordionContent>
		</GlassAccordionItem>
		<GlassAccordionItem value="b">
			<GlassAccordionTrigger>Bend</GlassAccordionTrigger>
			<GlassAccordionContent>Refracted.</GlassAccordionContent>
		</GlassAccordionItem>
	{:else}
		<GlassAccordionList aria-label="Parts">
			<GlassAccordionItem value="a">
				<GlassAccordionTrigger>Frost</GlassAccordionTrigger>
				<GlassAccordionContent>Blurred.</GlassAccordionContent>
			</GlassAccordionItem>
			<GlassAccordionItem value="b">
				<GlassAccordionTrigger>Bend</GlassAccordionTrigger>
				<GlassAccordionContent>Refracted.</GlassAccordionContent>
			</GlassAccordionItem>
		</GlassAccordionList>
	{/if}
</GlassAccordion>
