import { Button } from '@ui-sdk/svelte/button';
import type { ComponentProps, Snippet } from 'svelte';
import type { GlassTempo } from '../vendor/engine';
import type { GlassMaterial } from '../core/glass-layer.svelte';
export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl';
export type GlassButtonProps = {
    /** The label as plain text: when it changes, the new one comes in letter by letter. */
    label?: string;
    /** Glass look. Default `clear`. */
    material?: GlassMaterial;
    size?: GlassButtonSize;
    /** An icon. Hand in another snippet and the new icon rises in out of a blur. */
    icon?: Snippet;
    iconPosition?: 'start' | 'end';
    /** Clear glass: how much tint covers the backdrop (0–1). */
    tint?: number;
    /** Hold and drag: the button follows the pointer a little way, stretches along the pull and swings back when let go. Default `true`. */
    pull?: boolean;
    /** `quick`: a label or an icon that changes comes in over 250 ms instead of about 400 (Emil Kowalski's timings). Default: the page's tempo (`setGlassTempo`), else `default`. */
    tempo?: GlassTempo;
    class?: string;
} & ComponentProps<typeof Button>;
declare const GlassButton: import("svelte").Component<GlassButtonProps, {}, "">;
type GlassButton = ReturnType<typeof GlassButton>;
export default GlassButton;
