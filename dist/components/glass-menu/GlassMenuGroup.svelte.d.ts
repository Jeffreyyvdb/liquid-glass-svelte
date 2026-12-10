import { MenuGroup } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuGroupProps = {
    class?: string;
} & ComponentProps<typeof MenuGroup>;
declare const GlassMenuGroup: import("svelte").Component<GlassMenuGroupProps, {}, "">;
type GlassMenuGroup = ReturnType<typeof GlassMenuGroup>;
export default GlassMenuGroup;
