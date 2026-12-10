import { ToastAction } from '@ui-sdk/svelte/toast';
import type { ComponentProps } from 'svelte';
export type GlassToastActionProps = {
    class?: string;
} & ComponentProps<typeof ToastAction>;
declare const GlassToastAction: import("svelte").Component<GlassToastActionProps, {}, "">;
type GlassToastAction = ReturnType<typeof GlassToastAction>;
export default GlassToastAction;
