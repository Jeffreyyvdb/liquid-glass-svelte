import { MenuContent } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuContentProps = {
    class?: string;
} & ComponentProps<typeof MenuContent>;
declare const GlassMenuContent: import("svelte").Component<GlassMenuContentProps, {}, "">;
type GlassMenuContent = ReturnType<typeof GlassMenuContent>;
export default GlassMenuContent;
