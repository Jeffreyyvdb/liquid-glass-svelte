import { Toast } from '@ui-sdk/svelte/toast';
import type { ComponentProps, Snippet } from 'svelte';
export type GlassToastProps = {
    /** What stands before the text, in place of the type's icon (an avatar, an app's mark). `null`: nothing. */
    icon?: Snippet | null;
    /** Classes for the toast: `rounded-[22px]` by default. */
    class?: string;
} & ComponentProps<typeof Toast>;
declare const GlassToast: import("svelte").Component<GlassToastProps, {}, "">;
type GlassToast = ReturnType<typeof GlassToast>;
export default GlassToast;
