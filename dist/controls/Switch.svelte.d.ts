import type { Theme } from './shared.svelte';
export type SwitchProps = {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: string;
    description?: string;
    theme?: Theme;
    /** Colour of the track while on: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
    color?: string;
    size?: 'sm' | 'md' | 'lg';
    labelSide?: 'left' | 'right';
    disabled?: boolean;
    /** Submits with the form around it under this name while on. */
    name?: string;
    /** Names the control when it has no visible `label`. */
    'aria-label'?: string;
    'aria-labelledby'?: string;
    /** Pressed lens size relative to the resting knob. */
    lensScale?: number;
    refraction?: number;
    knobBounce?: number;
};
declare const Switch: import("svelte").Component<SwitchProps, {}, "checked">;
type Switch = ReturnType<typeof Switch>;
export default Switch;
