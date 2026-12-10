import { MenuShortcut } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuShortcutProps = {
    class?: string;
} & ComponentProps<typeof MenuShortcut>;
declare const GlassMenuShortcut: import("svelte").Component<GlassMenuShortcutProps, {}, "">;
type GlassMenuShortcut = ReturnType<typeof GlassMenuShortcut>;
export default GlassMenuShortcut;
