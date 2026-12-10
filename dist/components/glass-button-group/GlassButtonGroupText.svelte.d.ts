import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
export type GlassButtonGroupTextProps = {
    children?: Snippet;
    class?: string;
} & HTMLAttributes<HTMLSpanElement>;
declare const GlassButtonGroupText: import("svelte").Component<GlassButtonGroupTextProps, {}, "">;
type GlassButtonGroupText = ReturnType<typeof GlassButtonGroupText>;
export default GlassButtonGroupText;
