import { MenuItem } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassDropdownMenuItemProps = {
    class?: string;
} & ComponentProps<typeof MenuItem>;
declare const GlassDropdownMenuItem: import("svelte").Component<GlassDropdownMenuItemProps, {}, "">;
type GlassDropdownMenuItem = ReturnType<typeof GlassDropdownMenuItem>;
export default GlassDropdownMenuItem;
