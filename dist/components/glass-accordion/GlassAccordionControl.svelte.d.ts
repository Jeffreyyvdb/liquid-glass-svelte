import type { GlassButtonProps } from '../GlassButton.svelte';
/** The up, down and close buttons. `children` replaces the icon. */
export type GlassAccordionControlProps = GlassButtonProps;
type $$ComponentProps = GlassAccordionControlProps & {
    shown: boolean;
};
declare const GlassAccordionControl: import("svelte").Component<$$ComponentProps, {}, "">;
type GlassAccordionControl = ReturnType<typeof GlassAccordionControl>;
export default GlassAccordionControl;
