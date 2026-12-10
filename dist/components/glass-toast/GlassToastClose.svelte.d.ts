import { ToastClose } from '@ui-sdk/svelte/toast';
import type { ComponentProps } from 'svelte';
export type GlassToastCloseProps = {
    class?: string;
} & ComponentProps<typeof ToastClose>;
declare const GlassToastClose: import("svelte").Component<GlassToastCloseProps, {}, "">;
type GlassToastClose = ReturnType<typeof GlassToastClose>;
export default GlassToastClose;
