<!--
	The answers, at the end of the pane, no more than three. Write them in the order of a row:
	Cancel first, the main action last. One or two sit side by side, one width each, the main one
	trailing; two that do not fit, or three, stack, the main one on top and Cancel at the bottom.
	`stack` stacks them always, `stack={false}` keeps three in a row.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLAttributes } from 'svelte/elements';

	export type GlassDialogFooterProps = { class?: string; stack?: boolean; children?: Snippet } & HTMLAttributes<HTMLDivElement>;
</script>

<script lang="ts">
	const { class: className = '', stack, children, ...rest }: GlassDialogFooterProps = $props();

	// Upstream counts its children (`Children.toArray(children).length`). A snippet cannot be counted, so the footer's own elements are.
	let count = $state(0);
	const counted: Attachment<HTMLElement> = (footer) => {
		const number = () => (count = footer.children.length);
		number();
		const watch = new MutationObserver(number);
		watch.observe(footer, { childList: true });
		return () => watch.disconnect();
	};

	const stacked = $derived(stack ?? count > 2);
	// A row that wraps backwards. Each button starts at half the row (less half the gap) and never
	// narrower than its words, so the two share it in one width until either needs more than half;
	// then they wrap, and the first (Cancel) goes to the bottom line. One alone fills the row.
	const layout = $derived(stacked ? 'flex-col-reverse' : 'flex-wrap-reverse *:grow *:basis-[calc(50%-5px)]');
</script>

<div class="-mx-2 mt-2.5 flex gap-2.5 {layout} {className}" {...rest} {@attach counted}>
	{@render children?.()}
</div>
