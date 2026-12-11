import { getContext, setContext } from 'svelte';
const SHARED = Symbol('liquid-glass-carousel');
const ARRIVAL = Symbol('liquid-glass-carousel-arrival');
export const setSharedContext = (shared) => setContext(SHARED, shared);
export const getSharedContext = () => getContext(SHARED) ?? (() => ({ controller: null, rotates: false, vertical: false }));
/** What the pill of dots does with the play button over it while the two arrive (upstream's Arrival): nothing, one body with it, or letting it go. */
export const setArrivalContext = (arrival) => setContext(ARRIVAL, arrival);
export const getArrivalContext = () => getContext(ARRIVAL) ?? (() => 'none');
