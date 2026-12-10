import { DialogTitle } from '@ui-sdk/svelte/dialog';
import type { ComponentProps } from 'svelte';
export type GlassDialogTitleProps = {
    class?: string;
} & ComponentProps<typeof DialogTitle>;
declare const GlassDialogTitle: import("svelte").Component<GlassDialogTitleProps, {}, "">;
type GlassDialogTitle = ReturnType<typeof GlassDialogTitle>;
export default GlassDialogTitle;
