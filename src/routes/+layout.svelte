<script lang="ts">
	import './layout.css';
	import { GlassStyles } from '#lib';

	const { children } = $props();

	// The probe waits for this before it looks at a page: a page that has loaded may not have hydrated.
	$effect(() => document.documentElement.setAttribute('data-hydrated', ''));
</script>

<GlassStyles />
{@render children()}
