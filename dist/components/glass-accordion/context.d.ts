import type { Glass, Steps } from './glass-accordion';
/** The accordion's glass, for its items, triggers and content (upstream's GlassContext). A function: its props may change. */
export declare const setGlassContext: (glass: () => Glass) => () => Glass;
export declare const getGlassContext: () => (() => Glass | null);
/** What the up, down and close buttons step through (upstream's StepsContext). */
export declare const setStepsContext: (steps: () => Steps) => () => Steps;
export declare const getStepsContext: () => (() => Steps | null);
/** A style attribute made of the glass's custom properties and the one a caller gave (upstream spreads `look` under the caller's `style`). */
export declare const withLook: (look: string | undefined, style: string | null | undefined) => string;
