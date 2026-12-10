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
declare const GlassDialogClose: import("svelte").Component<GlassDialogCloseProps, {}, "">;
type GlassDialogClose = ReturnType<typeof GlassDialogClose>;
export default GlassDialogClose;
