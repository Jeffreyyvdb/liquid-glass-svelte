import { MenuRadioGroup } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuRadioGroupProps = {
    class?: string;
} & ComponentProps<typeof MenuRadioGroup>;
declare const GlassMenuRadioGroup: import("svelte").Component<GlassMenuRadioGroupProps, {}, "value">;
type GlassMenuRadioGroup = ReturnType<typeof GlassMenuRadioGroup>;
export default GlassMenuRadioGroup;
