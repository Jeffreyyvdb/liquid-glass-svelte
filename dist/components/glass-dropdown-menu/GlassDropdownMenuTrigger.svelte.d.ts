import { MenuTrigger } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassDropdownMenuTriggerProps = {
    /** The trigger's label as plain text. */
    label?: string;
    class?: string;
} & ComponentProps<typeof MenuTrigger>;
declare const GlassDropdownMenuTrigger: import("svelte").Component<GlassDropdownMenuTriggerProps, {}, "">;
type GlassDropdownMenuTrigger = ReturnType<typeof GlassDropdownMenuTrigger>;
export default GlassDropdownMenuTrigger;
