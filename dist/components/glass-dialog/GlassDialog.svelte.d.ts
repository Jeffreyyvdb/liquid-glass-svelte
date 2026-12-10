import { AlertDialog } from '@ui-sdk/svelte/alert-dialog';
import { Dialog } from '@ui-sdk/svelte/dialog';
import type { ComponentProps } from 'svelte';
/**
 * The dialog is always a pane in the middle: a sheet is another component's motion (`presentation`
 * is fixed to `dialog`). `alert` makes it an alert dialog: always modal, a press outside does not
 * close it, and its controller is `createAlertDialogController()` or the `controller` of a `createConfirm()`.
 */
export type GlassDialogProps = (ComponentProps<typeof Dialog> & {
    alert?: false;
}) | (ComponentProps<typeof AlertDialog> & {
    alert: true;
});
declare const GlassDialog: import("svelte").Component<GlassDialogProps, {}, "open">;
type GlassDialog = ReturnType<typeof GlassDialog>;
export default GlassDialog;
