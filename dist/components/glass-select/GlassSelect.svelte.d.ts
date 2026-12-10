import type { Snippet } from 'svelte';
import type { GlassTempo } from '../../vendor/engine';
export type GlassSelectOption = {
    value: string;
    label: string | number | Snippet;
    disabled?: boolean;
};
export type GlassSelectProps = {
    label: string | number | Snippet;
    options: GlassSelectOption[];
    /** The chosen option's value, `null` for none. Left out, the select keeps its own. */
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
    placeholder?: string;
    disabled?: boolean;
    name?: string;
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
    class?: string;
};
declare const GlassSelect: import("svelte").Component<GlassSelectProps, {}, "value">;
type GlassSelect = ReturnType<typeof GlassSelect>;
export default GlassSelect;
