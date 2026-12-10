import { MenuRadioItem } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuRadioItemProps = {
    class?: string;
} & ComponentProps<typeof MenuRadioItem>;
declare const GlassMenuRadioItem: import("svelte").Component<GlassMenuRadioItemProps, {}, "">;
type GlassMenuRadioItem = ReturnType<typeof GlassMenuRadioItem>;
export default GlassMenuRadioItem;
