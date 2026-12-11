<!-- Play or pause, drawn as Hugeicons' free set draws them (upstream's `glyph`): an outline 1.5 wide on a 24 box, so the kit needs no icon package. -->
<script lang="ts">
	const { paths, size = 18 }: { paths: string[]; size?: number } = $props();
</script>

<svg
	aria-hidden="true"
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="1.5"
	stroke-linejoin="round"
	style="width:{size}px;height:{size}px"
	class="pointer-events-none"
>
	{#each paths as d (d)}<path {d} />{/each}
</svg>
