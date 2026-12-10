import type { FieldErrorProps } from '@ui-sdk/svelte/field';
import type { Snippet } from 'svelte';
export type GlassInputErrorProps = {
    /** The message. Write it in the page's language. */
    children: Snippet;
    /** When it shows, as UI SDK's FieldError takes it: a validity flag (`'valueMissing'`, `'typeMismatch'`…), `true` for an error of your own (with the Field's `invalid`), or left out for any problem. */
    match?: FieldErrorProps['match'];
    /** How long the pill stays before it goes up and out, in ms; `0` keeps it while the value is wrong. The message stays for screen readers either way. Default 2000. */
    hideAfter?: number;
    /** Called with `true` as a pill comes in and `false` as the last one starts to go, on the same frame: the pill takes no room, so this is how what is below it makes room (a button under the field moves down). */
    onShownChange?: (shown: boolean) => void;
    /** On the pill: its colours, say. */
    class?: string;
};
declare const GlassInputError: import("svelte").Component<GlassInputErrorProps, {}, "">;
type GlassInputError = ReturnType<typeof GlassInputError>;
export default GlassInputError;
