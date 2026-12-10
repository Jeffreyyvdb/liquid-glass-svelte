import { PopoverDescription } from '@ui-sdk/svelte/popover';
import type { ComponentProps } from 'svelte';
export type GlassPopoverDescriptionProps = {
    class?: string;
} & ComponentProps<typeof PopoverDescription>;
declare const GlassPopoverDescription: import("svelte").Component<GlassPopoverDescriptionProps, {}, "">;
type GlassPopoverDescription = ReturnType<typeof GlassPopoverDescription>;
export default GlassPopoverDescription;
