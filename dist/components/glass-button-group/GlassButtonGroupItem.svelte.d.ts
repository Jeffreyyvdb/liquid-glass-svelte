import { ToolbarButton } from '@ui-sdk/svelte/toolbar';
import type { ComponentProps } from 'svelte';
export type GlassButtonGroupItemProps = {
    /**
     * The item's word, for an item that is an icon: under the pointer or with the keyboard's focus
     * on it the word comes in beside the icon, and goes again after; under a finger it stays a
     * moment. It is the item's `aria-label` too, unless you give one. `--glass-open: 1` on the
     * item keeps the word shown: `class="sm:[--glass-open:1]"` is a label where there is room
     * and an icon that shows its word where there is not. Not with `render`.
     */
    reveal?: string;
    class?: string;
} & ComponentProps<typeof ToolbarButton>;
declare const GlassButtonGroupItem: import("svelte").Component<GlassButtonGroupItemProps, {}, "">;
type GlassButtonGroupItem = ReturnType<typeof GlassButtonGroupItem>;
export default GlassButtonGroupItem;
