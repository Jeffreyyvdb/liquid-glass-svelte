import { ToastDescription } from '@ui-sdk/svelte/toast';
import type { ComponentProps } from 'svelte';
export type GlassToastDescriptionProps = {
    class?: string;
} & ComponentProps<typeof ToastDescription>;
declare const GlassToastDescription: import("svelte").Component<GlassToastDescriptionProps, {}, "">;
type GlassToastDescription = ReturnType<typeof GlassToastDescription>;
export default GlassToastDescription;
