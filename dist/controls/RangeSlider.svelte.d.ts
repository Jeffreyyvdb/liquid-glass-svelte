import type { IconName } from './Icon.svelte';
import type { Theme } from './shared.svelte';
export type RangeSliderProps = {
    value?: number;
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    /** Submits the value with the form around it under this name. */
    name?: string;
    theme?: Theme;
    /** Colour of the filled part of the track: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
    color?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    startIcon?: IconName | 'none';
    endIcon?: IconName | 'none';
    showValue?: boolean;
    /** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
    restFrost?: number;
    /** Size of the lens while held: 1 (default) is the full lens, down to 0.57, where it is no taller than the thumb at rest. Its optics shrink with it. */
    lensScale?: number;
    refraction?: number;
    dispersion?: number;
    rimIntensity?: number;
    magnification?: number;
    motionStretch?: number;
    motionSmoothing?: number;
    pressSpeed?: number;
    pressBounce?: number;
};
declare const RangeSlider: import("svelte").Component<RangeSliderProps, {}, "value">;
type RangeSlider = ReturnType<typeof RangeSlider>;
export default RangeSlider;
