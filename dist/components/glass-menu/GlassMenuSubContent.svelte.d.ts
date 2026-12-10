import { MenuSubContent } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuSubContentProps = {
    class?: string;
} & ComponentProps<typeof MenuSubContent>;
declare const GlassMenuSubContent: import("svelte").Component<GlassMenuSubContentProps, {}, "">;
type GlassMenuSubContent = ReturnType<typeof GlassMenuSubContent>;
export default GlassMenuSubContent;
