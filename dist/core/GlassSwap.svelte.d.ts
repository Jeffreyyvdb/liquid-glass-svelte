import type { Snippet } from 'svelte';
type Props = {
    /** Plain text: a change comes in letter by letter. */
    text?: string | number;
    /** With `children`: a value that stands for what they show. A change of it plays the change. */
    look?: unknown;
    children?: Snippet;
};
declare const GlassSwap: import("svelte").Component<Props, {}, "">;
type GlassSwap = ReturnType<typeof GlassSwap>;
export default GlassSwap;
