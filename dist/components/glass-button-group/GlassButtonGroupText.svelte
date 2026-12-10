<!-- Text that is not a button: a unit, a count, a label for the items next to it. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	export type GlassButtonGroupTextProps = { children?: Snippet; class?: string } & HTMLAttributes<HTMLSpanElement>;
</script>

<script lang="ts">
	import { getGroupContext } from './context';
	import { items } from './styles';

	const { children, class: className = '', ...rest }: GlassButtonGroupTextProps = $props();

	const group = getGroupContext();
	const size = $derived(group().size);
</script>

<span class="inline-flex shrink-0 items-center justify-center {items[size]} font-medium opacity-70 {className}" {...rest}>
	{@render children?.()}
</span>
