<script lang="ts">
	const { path }: { path: string } = $props();
</script>

<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2.5} stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none">
	<path d={path} />
</svg>
