<!-- The arrow of a step: to the slide before or the one after, up and down in a vertical carousel (upstream's `chevron` and `icon`). -->
<script lang="ts">
	const { vertical, after }: { vertical: boolean; after: boolean } = $props();
</script>

{#snippet icon(path: string)}
	<svg
		aria-hidden="true"
		viewBox="0 0 24 24"
		width="18"
		height="18"
		fill="none"
		stroke="currentColor"
		stroke-width="1.75"
		stroke-linecap="round"
		stroke-linejoin="round"
		style="width:18px;height:18px"
		class="pointer-events-none"
	>
		<path d={path} />
	</svg>
{/snippet}

{#if vertical}
	{@render icon(after ? 'm6 9 6 6 6-6' : 'm18 15-6-6-6 6')}
{:else}
	<span class="inline-flex rtl:-scale-x-100">{@render icon(after ? 'm9 18 6-6-6-6' : 'm15 18-6-6 6-6')}</span>
{/if}
