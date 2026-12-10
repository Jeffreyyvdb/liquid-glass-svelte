import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
export type GlassDialogFooterProps = {
    class?: string;
    stack?: boolean;
    children?: Snippet;
} & HTMLAttributes<HTMLDivElement>;
declare const GlassDialogFooter: import("svelte").Component<GlassDialogFooterProps, {}, "">;
type GlassDialogFooter = ReturnType<typeof GlassDialogFooter>;
export default GlassDialogFooter;
