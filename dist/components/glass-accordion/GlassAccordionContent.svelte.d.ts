import { AccordionPanel } from '@ui-sdk/svelte/accordion';
import type { ComponentProps } from 'svelte';
export type GlassAccordionContentProps = {
    class?: string;
} & ComponentProps<typeof AccordionPanel>;
declare const GlassAccordionContent: import("svelte").Component<GlassAccordionContentProps, {}, "">;
type GlassAccordionContent = ReturnType<typeof GlassAccordionContent>;
export default GlassAccordionContent;
