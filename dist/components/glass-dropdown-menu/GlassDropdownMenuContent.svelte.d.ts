import { MenuContent } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassDropdownMenuContentProps = {
    class?: string;
} & ComponentProps<typeof MenuContent>;
declare const GlassDropdownMenuContent: import("svelte").Component<GlassDropdownMenuContentProps, {}, "">;
type GlassDropdownMenuContent = ReturnType<typeof GlassDropdownMenuContent>;
export default GlassDropdownMenuContent;
