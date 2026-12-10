import { DialogContent } from '@ui-sdk/svelte/dialog';
import type { ComponentProps } from 'svelte';
import type { GlassCardProps } from '../GlassCard.svelte';
export type GlassDialogContentProps = {
    class?: string;
    /** How dark the page goes behind the dialog, 0–1 (default 0.3). `0` leaves it as it is, and so does `modal={false}`. */
    dim?: number;
    /** The pane's glass: how much tint covers the page (0–1, default 0.6: white on a light page, black on a dark one). */
    tint?: number;
    /** The pane's glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
    blur?: number;
} & Pick<GlassCardProps, 'optics'> & ComponentProps<typeof DialogContent> & {
    /** The pane is the glass card, so the element it renders is not yours to choose. */
    render?: never;
};
declare const GlassDialogContent: import("svelte").Component<GlassDialogContentProps, {}, "">;
type GlassDialogContent = ReturnType<typeof GlassDialogContent>;
export default GlassDialogContent;
