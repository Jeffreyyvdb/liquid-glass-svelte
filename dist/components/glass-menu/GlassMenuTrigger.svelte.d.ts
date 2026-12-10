import { MenuTrigger } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuTriggerProps = {
    class?: string;
} & ComponentProps<typeof MenuTrigger>;
declare const GlassMenuTrigger: import("svelte").Component<GlassMenuTriggerProps, {}, "">;
type GlassMenuTrigger = ReturnType<typeof GlassMenuTrigger>;
export default GlassMenuTrigger;
