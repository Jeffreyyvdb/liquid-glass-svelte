import { PopoverContent } from '@ui-sdk/svelte/popover';
import type { ComponentProps } from 'svelte';
export type GlassPopoverContentProps = {
    class?: string;
    /**
     * Where the popover lies over its button. `center` (default): around it, the button in its
     * middle. `edge`: from the button's own edge, growing away from it (see `side`).
     */
    over?: 'center' | 'edge';
    /** With `over="edge"`: which way the popover grows from its button, down (`bottom`) or up (`top`). It flips when there is no room. */
    side?: 'top' | 'bottom';
} & ComponentProps<typeof PopoverContent>;
declare const GlassPopoverContent: import("svelte").Component<GlassPopoverContentProps, {}, "">;
type GlassPopoverContent = ReturnType<typeof GlassPopoverContent>;
export default GlassPopoverContent;
