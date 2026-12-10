import { getContext, setContext } from 'svelte'

import type { Glass } from './glass-toast.svelte'

const GLASS = Symbol('liquid-glass-toast')
const REACHING = Symbol('liquid-glass-toast-reaching')

/** The toaster's glass, for its toasts and its header (upstream's GlassContext). A function: its props may change. */
export const setGlassContext = (glass: () => Glass) => setContext(GLASS, glass)
export const getGlassContext = (): (() => Glass) | undefined => getContext<(() => Glass) | undefined>(GLASS)

/** Whether the header's clear button is reached for (upstream's Reaching). */
export const setReachingContext = (reaching: () => boolean) => setContext(REACHING, reaching)
export const getReachingContext = (): (() => boolean) => getContext<(() => boolean) | undefined>(REACHING) ?? (() => false)
