import type { Theme } from './shared.svelte';
export type CheckboxProps = {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: string;
    description?: string;
    theme?: Theme;
    /** Colour of the box while checked: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
    color?: string;
    shape?: 'rounded' | 'circle';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    /** Submits with the form around it under this name while checked. */
    name?: string;
    /** Names the control when it has no visible `label`. */
    'aria-label'?: string;
    'aria-labelledby'?: string;
    /** Lens swell while pressed. */
    swell?: number;
};
declare const Checkbox: import("svelte").Component<CheckboxProps, {}, "checked">;
type Checkbox = ReturnType<typeof Checkbox>;
export default Checkbox;
