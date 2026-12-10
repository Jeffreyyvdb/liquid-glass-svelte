import { ToastTitle } from '@ui-sdk/svelte/toast';
import type { ComponentProps } from 'svelte';
export type GlassToastTitleProps = {
    class?: string;
} & ComponentProps<typeof ToastTitle>;
declare const GlassToastTitle: import("svelte").Component<GlassToastTitleProps, {}, "">;
type GlassToastTitle = ReturnType<typeof GlassToastTitle>;
export default GlassToastTitle;
