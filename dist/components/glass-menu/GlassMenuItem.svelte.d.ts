import { MenuItem } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuItemProps = {
    class?: string;
} & ComponentProps<typeof MenuItem>;
declare const GlassMenuItem: import("svelte").Component<GlassMenuItemProps, {}, "">;
type GlassMenuItem = ReturnType<typeof GlassMenuItem>;
export default GlassMenuItem;
