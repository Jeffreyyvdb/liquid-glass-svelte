import { getContext, setContext } from 'svelte';
const GLASS = Symbol('liquid-glass-toast');
const REACHING = Symbol('liquid-glass-toast-reaching');
/** The toaster's glass, for its toasts and its header (upstream's GlassContext). A function: its props may change. */
export const setGlassContext = (glass) => setContext(GLASS, glass);
export const getGlassContext = () => getContext(GLASS);
/** Whether the header's clear button is reached for (upstream's Reaching). */
export const setReachingContext = (reaching) => setContext(REACHING, reaching);
export const getReachingContext = () => getContext(REACHING) ?? (() => false);
