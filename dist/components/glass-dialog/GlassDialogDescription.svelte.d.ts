import { DialogDescription } from '@ui-sdk/svelte/dialog';
import type { ComponentProps } from 'svelte';
export type GlassDialogDescriptionProps = {
    class?: string;
} & ComponentProps<typeof DialogDescription>;
declare const GlassDialogDescription: import("svelte").Component<GlassDialogDescriptionProps, {}, "">;
type GlassDialogDescription = ReturnType<typeof GlassDialogDescription>;
export default GlassDialogDescription;
