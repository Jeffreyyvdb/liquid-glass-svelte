import { AccordionItem } from '@ui-sdk/svelte/accordion';
import type { ComponentProps } from 'svelte';
export type GlassAccordionItemProps = {
    class?: string;
} & ComponentProps<typeof AccordionItem>;
declare const GlassAccordionItem: import("svelte").Component<GlassAccordionItemProps, {}, "">;
type GlassAccordionItem = ReturnType<typeof GlassAccordionItem>;
export default GlassAccordionItem;
