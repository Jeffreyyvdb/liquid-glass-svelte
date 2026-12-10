import { PopoverTitle } from '@ui-sdk/svelte/popover';
import type { ComponentProps } from 'svelte';
export type GlassPopoverTitleProps = {
    class?: string;
} & ComponentProps<typeof PopoverTitle>;
declare const GlassPopoverTitle: import("svelte").Component<GlassPopoverTitleProps, {}, "">;
type GlassPopoverTitle = ReturnType<typeof GlassPopoverTitle>;
export default GlassPopoverTitle;
