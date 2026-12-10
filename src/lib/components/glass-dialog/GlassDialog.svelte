<!--
	GlassDialog — a pane of glass that rises over the whole page. The page dims and waits behind
	it; the pane comes up in the middle of the screen, a little past its size, then settled, in
	Card's glass frosted further, so what is on it reads over a page of text, and bends the page it
	covers. Closing lets it sink back, faster than it came.
	Inside, it is laid out as Apple's alerts are (Human Interface Guidelines, Alerts): the title and
	the message lead, further in from the edge than the buttons; the buttons are capsules, side by
	side and of one width, the main one trailing; three of them, or two that do not fit, stack, the
	main one on top and Cancel at the bottom; and the pane's corners are the buttons' corners grown
	by the space around them, so the two curves run together.

	  <GlassDialog>
	    <GlassDialogTrigger>Rename</GlassDialogTrigger>
	    <GlassDialogContent>
	      <GlassDialogTitle>Rename Board</GlassDialogTitle>
	      <GlassDialogDescription>Everyone on the team will see the new name.</GlassDialogDescription>
	      <GlassDialogFooter>
	        <GlassDialogClose>Cancel</GlassDialogClose>
	        <GlassDialogClose variant="solid" onclick={save}>Save</GlassDialogClose>
	      </GlassDialogFooter>
	    </GlassDialogContent>
	  </GlassDialog>

	The trigger is a GlassButton (`render` puts it on your own element); without one, open it
	yourself with `bind:open` or a controller (`createDialogController`).
	`inline` on the content keeps the dialog and its dim inside the positioned box around it (an app
	preview) instead of over the page; pair it with `modal="trap-focus"`.
	`alert` on GlassDialog makes it an alert dialog, for a question that must be answered ("Delete
	this board?"): a press outside does not close it, the pane is narrower, and focus starts on its
	first Close part, the least destructive answer. `createConfirm()` asks it from code:
	`if (await ask()) remove()`, with `controller={ask.controller}` on the dialog and
	`value="confirm"` on the Close part that agrees.
	UI SDK owns the behaviour (the top layer, the inert page, the focus trap, Escape, the outside
	press, ARIA); the kit's engine owns the material. Command-Period cancels, as Escape does.
	Without WebGL2 it is a plain frosted panel. Port of upstream's `glass-dialog.tsx`.
-->
<script lang="ts" module>
	import { AlertDialog } from '@ui-sdk/svelte/alert-dialog';
	import { Dialog } from '@ui-sdk/svelte/dialog';
	import type { ComponentProps } from 'svelte';

	/**
	 * The dialog is always a pane in the middle: a sheet is another component's motion (`presentation`
	 * is fixed to `dialog`). `alert` makes it an alert dialog: always modal, a press outside does not
	 * close it, and its controller is `createAlertDialogController()` or the `controller` of a `createConfirm()`.
	 */
	export type GlassDialogProps = (ComponentProps<typeof Dialog> & { alert?: false }) | (ComponentProps<typeof AlertDialog> & { alert: true });
</script>

<script lang="ts">
	import { setGlassDialogContext } from './context';

	let { children, open = $bindable(), ...props }: GlassDialogProps = $props();

	setGlassDialogContext(() => ({ alert: props.alert === true, modal: props.alert === true ? true : ((props as ComponentProps<typeof Dialog>).modal ?? true) }));
</script>

{#if props.alert}
	{@const { alert: _, ...options } = props}
	<AlertDialog bind:open {...options}>
		{@render children?.()}
	</AlertDialog>
{:else}
	{@const { alert: _, modal = true, ...options } = props}
	<Dialog bind:open {modal} {...options} presentation="dialog">
		{@render children?.()}
	</Dialog>
{/if}
