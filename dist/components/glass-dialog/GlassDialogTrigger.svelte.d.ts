import { DialogTrigger } from '@ui-sdk/svelte/dialog';
import type { ComponentProps } from 'svelte';
import type { GlassButtonProps } from '../GlassButton.svelte';
export type GlassDialogTriggerProps = {
    class?: string;
} & Pick<GlassButtonProps, 'material' | 'size' | 'icon' | 'iconPosition' | 'tint' | 'pull'> & ComponentProps<typeof DialogTrigger>;
declare const GlassDialogTrigger: import("svelte").Component<GlassDialogTriggerProps, {}, "">;
type GlassDialogTrigger = ReturnType<typeof GlassDialogTrigger>;
export default GlassDialogTrigger;
