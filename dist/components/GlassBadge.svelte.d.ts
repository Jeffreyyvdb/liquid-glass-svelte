export type GlassBadgeProps = {
    /** The text: one short word. */
    label: string;
    /** Separator colour (CSS). Default: the text colour. */
    dotColor?: string;
    /** Loops per second at rest. */
    speed?: number;
    /** Opacity of the tint over the backdrop (0–1). */
    tint?: number;
    class?: string;
};
declare const GlassBadge: import("svelte").Component<GlassBadgeProps, {}, "">;
type GlassBadge = ReturnType<typeof GlassBadge>;
export default GlassBadge;
