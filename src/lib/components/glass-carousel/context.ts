import type { CarouselController } from '@ui-sdk/svelte/carousel'
import { getContext, setContext } from 'svelte'

import type { GlassDroplet } from '../../core/glass-layer.svelte'

const SHARED = Symbol('liquid-glass-carousel')
const ARRIVAL = Symbol('liquid-glass-carousel-arrival')

/** What the parts under a carousel need of it (upstream's Shared). A function: its props may change. */
export type Shared = { controller: CarouselController; rotates: boolean; vertical: boolean }
export const setSharedContext = (shared: () => Shared) => setContext(SHARED, shared)
export const getSharedContext = (): (() => Shared) =>
  getContext<(() => Shared) | undefined>(SHARED) ?? (() => ({ controller: null as unknown as CarouselController, rotates: false, vertical: false }))

/** What the pill of dots does with the play button over it while the two arrive (upstream's Arrival): nothing, one body with it, or letting it go. */
export const setArrivalContext = (arrival: () => GlassDroplet) => setContext(ARRIVAL, arrival)
export const getArrivalContext = (): (() => GlassDroplet) => getContext<(() => GlassDroplet) | undefined>(ARRIVAL) ?? (() => 'none')
