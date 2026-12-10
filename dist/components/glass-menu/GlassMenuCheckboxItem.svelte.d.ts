import { MenuCheckboxItem } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuCheckboxItemProps = {
    class?: string;
} & ComponentProps<typeof MenuCheckboxItem>;
declare const GlassMenuCheckboxItem: import("svelte").Component<GlassMenuCheckboxItemProps, {}, "checked">;
type GlassMenuCheckboxItem = ReturnType<typeof GlassMenuCheckboxItem>;
export default GlassMenuCheckboxItem;
