import { getContext, setContext } from 'svelte';
const GLASS = Symbol('liquid-glass-accordion');
const STEPS = Symbol('liquid-glass-accordion-steps');
/** The accordion's glass, for its items, triggers and content (upstream's GlassContext). A function: its props may change. */
export const setGlassContext = (glass) => setContext(GLASS, glass);
export const getGlassContext = () => getContext(GLASS) ?? (() => null);
/** What the up, down and close buttons step through (upstream's StepsContext). */
export const setStepsContext = (steps) => setContext(STEPS, steps);
export const getStepsContext = () => getContext(STEPS) ?? (() => null);
/** A style attribute made of the glass's custom properties and the one a caller gave (upstream spreads `look` under the caller's `style`). */
export const withLook = (look, style) => [look, style].filter(Boolean).join(';');
