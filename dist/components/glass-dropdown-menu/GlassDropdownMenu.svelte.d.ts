import { Menu } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
import type { GlassTempo } from '../../vendor/engine';
export type GlassDropdownMenuProps = ComponentProps<typeof Menu> & {
    /**
     * The control itself unfolds into the menu (Popover's opening). `center`: the menu lies around
     * it. `edge`: from the control's own edge, growing away from it. Left out, the list swells out
     * of the control on a neck.
     */
    over?: 'center' | 'edge';
    /**
     * With `over`: which way the menu comes into place. `top` (default): the control is thrown down
     * and the menu comes down from above. `bottom`: the other way up.
     */
    from?: 'top' | 'bottom';
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
};
declare const GlassDropdownMenu: import("svelte").Component<GlassDropdownMenuProps, {}, "open">;
type GlassDropdownMenu = ReturnType<typeof GlassDropdownMenu>;
export default GlassDropdownMenu;
