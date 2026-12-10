<!-- The pills, one under the other, each as wide as its own label. (The tiles need no list.) -->
<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	export type GlassAccordionListProps = HTMLAttributes<HTMLDivElement>;
</script>

<script lang="ts">
	const { children, class: className = '', ...rest }: GlassAccordionListProps = $props();
</script>

<div role="list" class="flex flex-col items-start gap-3 {className}" {...rest}>
	{@render children?.()}
</div>
