import { AccordionTrigger } from '@ui-sdk/svelte/accordion';
import type { ComponentProps } from 'svelte';
export type GlassAccordionTriggerProps = {
    class?: string;
} & ComponentProps<typeof AccordionTrigger>;
declare const GlassAccordionTrigger: import("svelte").Component<GlassAccordionTriggerProps, {}, "">;
type GlassAccordionTrigger = ReturnType<typeof GlassAccordionTrigger>;
export default GlassAccordionTrigger;
