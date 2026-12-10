import { Popover } from '@ui-sdk/svelte/popover';
import type { ComponentProps } from 'svelte';
import type { GlassTempo } from '../../vendor/engine';
export type GlassPopoverProps = ComponentProps<typeof Popover> & {
    /**
     * Which way the popover comes into place. `bottom` (default): the button is thrown up and the
     * popover comes up from below. `top`: the button is thrown down and it comes down from above.
     */
    from?: 'top' | 'bottom';
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
};
declare const GlassPopover: import("svelte").Component<GlassPopoverProps, {}, "open">;
type GlassPopover = ReturnType<typeof GlassPopover>;
export default GlassPopover;
