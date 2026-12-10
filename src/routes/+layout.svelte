<script lang="ts">
	import './layout.css';
	import { GlassStyles } from '#lib';

	const { children } = $props();
</script>

<GlassStyles />
{@render children()}
