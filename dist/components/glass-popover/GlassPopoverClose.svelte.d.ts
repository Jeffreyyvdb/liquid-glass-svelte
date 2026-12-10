import { PopoverClose } from '@ui-sdk/svelte/popover';
import type { ComponentProps } from 'svelte';
export type GlassPopoverCloseProps = {
    /** `quiet`: a soft button in the popover's own tone. `solid`: the main action. */
    variant?: 'quiet' | 'solid';
    class?: string;
} & ComponentProps<typeof PopoverClose>;
declare const GlassPopoverClose: import("svelte").Component<GlassPopoverCloseProps, {}, "">;
type GlassPopoverClose = ReturnType<typeof GlassPopoverClose>;
export default GlassPopoverClose;
