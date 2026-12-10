import { PopoverTrigger } from '@ui-sdk/svelte/popover';
import type { ComponentProps } from 'svelte';
export type GlassPopoverTriggerProps = {
    /** The trigger's label as plain text. */
    label?: string;
    class?: string;
} & ComponentProps<typeof PopoverTrigger>;
declare const GlassPopoverTrigger: import("svelte").Component<GlassPopoverTriggerProps, {}, "">;
type GlassPopoverTrigger = ReturnType<typeof GlassPopoverTrigger>;
export default GlassPopoverTrigger;
