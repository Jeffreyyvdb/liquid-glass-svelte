<!--
	A button that closes the dialog; `onclick` runs as it does. Its `value` is reported as the
	`returnValue` of `onOpenChange`, and an `action` that returns a Promise keeps the dialog open
	until it settles. With `type="submit"` inside a `<form method="dialog">` it submits the form
	instead, and the form closes the dialog once it is valid.
-->
<script lang="ts" module>
	import { DialogClose } from '@ui-sdk/svelte/dialog';
	import type { ComponentProps } from 'svelte';

	export type GlassDialogCloseProps = {
		/**
		 * `quiet`: a soft button in the pane's own tone (Cancel, and every other answer). `solid`: the
		 * main action, in Apple's blue. `destructive`: Apple's red, in words on the soft button, for an
		 * answer that destroys something the visitor did not set out to destroy ("Don't Save"). When
		 * they did choose it (Empty Trash), the answer that confirms it is `solid`.
		 */
		variant?: 'quiet' | 'solid' | 'destructive';
		class?: string;
	} & ComponentProps<typeof DialogClose>;
</script>

<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { ACTION, LOOK } from './shared';

	const { variant = 'quiet', class: className = '', type, action, children, ...rest }: GlassDialogCloseProps = $props();

	const look = $derived(`${ACTION} ${LOOK[variant]} ${className}`);
</script>

<!-- A press lights the pane where it lands, as a choice in a menu does. -->
{#if type === 'submit'}
	<button data-glass-pick="" type="submit" class={look} {...rest as HTMLButtonAttributes}>{@render children?.({ pending: false, error: undefined })}</button>
{:else}
	<DialogClose data-glass-pick="" {action} class={look} {children} {...rest} />
{/if}
