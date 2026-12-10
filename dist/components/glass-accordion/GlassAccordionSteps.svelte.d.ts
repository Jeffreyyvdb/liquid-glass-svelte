import type { AccordionController, AccordionState } from '@ui-sdk/svelte/accordion';
import type { Snippet } from 'svelte';
import type { Entry } from './glass-accordion';
type $$ComponentProps = {
    state: AccordionState;
    controller: AccordionController;
    entries: Entry[];
    children?: Snippet;
};
declare const GlassAccordionSteps: import("svelte").Component<$$ComponentProps, {}, "">;
type GlassAccordionSteps = ReturnType<typeof GlassAccordionSteps>;
export default GlassAccordionSteps;
