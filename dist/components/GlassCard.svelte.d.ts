import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { GlassMaterial, GlassOptics } from '../core/glass-layer.svelte';
export type GlassCardProps = {
    children?: Snippet;
    /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the card's own background colour. */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the backdrop (0–1). Default: 0.85 of white on a light page, 0.62 of a dark grey on a dark one; yours applies to both. */
    tint?: number;
    /** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 3). `0` shows it sharp. */
    blur?: number;
    /** Repaint the backdrop every frame, for content that moves behind the card. It then draws while on screen. */
    live?: boolean;
    /** Fine-tuning of the glass: tint colour, a rim line, frost mix, bend, light and shadow. Merged over the card's own. */
    optics?: GlassOptics;
    class?: string;
    style?: string;
} & HTMLAttributes<HTMLDivElement>;
export declare const CARD_OPTICS: GlassOptics;
declare const GlassCard: import("svelte").Component<GlassCardProps, {}, "">;
type GlassCard = ReturnType<typeof GlassCard>;
export default GlassCard;
