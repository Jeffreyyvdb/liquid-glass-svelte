/** What the glass is built from: a change to any of these builds it again (the effect's dependencies upstream). `children` is the text. */
export type GlassBadgeBuild = {
    children: string;
    dotColor: string | undefined;
    speed: number;
    tint: number;
};
/** The body of upstream's GlassBadge effect, unchanged from `const host` down: builds the glass on `canvas`'s parent and returns its cleanup. */
export declare function buildBadge(canvas: HTMLCanvasElement | null | undefined, { children, dotColor, speed, tint }: GlassBadgeBuild): (() => void) | undefined;
