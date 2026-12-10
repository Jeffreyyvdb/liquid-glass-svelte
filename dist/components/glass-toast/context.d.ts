import type { Glass } from './glass-toast.svelte';
/** The toaster's glass, for its toasts and its header (upstream's GlassContext). A function: its props may change. */
export declare const setGlassContext: (glass: () => Glass) => () => Glass;
export declare const getGlassContext: () => (() => Glass) | undefined;
/** Whether the header's clear button is reached for (upstream's Reaching). */
export declare const setReachingContext: (reaching: () => boolean) => () => boolean;
export declare const getReachingContext: () => (() => boolean);
