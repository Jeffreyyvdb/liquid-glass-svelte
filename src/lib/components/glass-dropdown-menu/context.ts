import { getContext, setContext } from 'svelte'

const OVER = Symbol('liquid-glass-dropdown-over')
export type GlassDropdownMenuOver = 'center' | 'edge' | undefined

/** Where this menu lies over its control, if it does (upstream's OverContext). A function: the prop may change. */
export const setOverContext = (over: () => GlassDropdownMenuOver) => setContext(OVER, over)
export const getOverContext = (): (() => GlassDropdownMenuOver) => getContext<(() => GlassDropdownMenuOver) | undefined>(OVER) ?? (() => undefined)
