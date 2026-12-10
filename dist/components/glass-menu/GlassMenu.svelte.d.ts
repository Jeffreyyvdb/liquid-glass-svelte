import { Menu } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
import type { GlassTempo } from '../../vendor/engine';
export type GlassMenuProps = ComponentProps<typeof Menu> & {
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
};
declare const GlassMenu: import("svelte").Component<GlassMenuProps, {}, "open">;
type GlassMenu = ReturnType<typeof GlassMenu>;
export default GlassMenu;
