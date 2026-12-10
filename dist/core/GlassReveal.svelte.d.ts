import type { Snippet } from 'svelte';
type Props = {
    word: string | Snippet;
    shown: boolean;
    keep?: boolean;
    children?: Snippet;
};
declare const GlassReveal: import("svelte").Component<Props, {}, "">;
type GlassReveal = ReturnType<typeof GlassReveal>;
export default GlassReveal;
