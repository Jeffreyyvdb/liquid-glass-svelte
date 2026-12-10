import { MenuGroupLabel } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuLabelProps = {
    class?: string;
} & ComponentProps<typeof MenuGroupLabel>;
declare const GlassMenuLabel: import("svelte").Component<GlassMenuLabelProps, {}, "">;
type GlassMenuLabel = ReturnType<typeof GlassMenuLabel>;
export default GlassMenuLabel;
