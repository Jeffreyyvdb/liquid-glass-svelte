import type { DateInput } from '@ui-sdk/svelte/date-input';
import type { ComponentProps } from 'svelte';
import type { GlassDateReelMode } from './glass-date-reel/reels';
export { DATE_REEL, type GlassDateReelMode } from './glass-date-reel/reels';
type DateInputProps = ComponentProps<typeof DateInput>;
export type GlassDateReelProps = {
    /** Which reels: date and time (default), the date alone, or the time alone. */
    mode?: GlassDateReelMode;
    /** The value, as UI SDK's Date Input takes it: `"2026-12-10T09:00"`, `"2026-12-10"` or `"09:00"`. Bind it to control the picker. */
    value?: string | null;
    /** The value it starts with when uncontrolled. Left out, the reels start at now, read on the server and again in the browser (as upstream does), so a server-rendered page whose clocks may differ should pass one. */
    defaultValue?: string | null;
    /** Runs once a reel has come to rest on a new entry, and on every change from the keyboard. */
    onValueChange?: DateInputProps['onValueChange'];
    /** The earliest value (ISO). Also where the year reel begins (default: 100 years back). */
    min?: string;
    /** The latest value (ISO). Also where the year reel ends (default: 20 years ahead). */
    max?: string;
    /** A 12 or 24 hour clock. Defaults to the locale's. */
    hourCycle?: 12 | 24;
    /** The language for the reels' order, month names and AM/PM. Defaults to the page's. */
    locale?: string;
    /** Dates that can't be chosen (UI SDK's matchers). Date modes only. */
    unavailable?: DateInputProps['unavailable'];
    /** Minutes between two entries of the minute reel: 1 (default), 5, 10, 15 or 30. */
    minuteStep?: 1 | 5 | 10 | 15 | 30;
    /** The reels turn in, one after another, the first time the picker is seen. Default `true`. */
    intro?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;
    /** Submits the ISO value under this name. */
    name?: string;
    form?: string;
    /** UI SDK's controller (`createDateInputController()`, or `createTimeInputController()` with `mode="time"`), to set the value from elsewhere: the reels turn to it. */
    controller?: {
        setValue: (value: string | null) => boolean;
        getValue: () => string | null;
    };
    'aria-label'?: string;
    'aria-labelledby'?: string;
    /** On the picker: its width (it is as wide as its reels by default). */
    class?: string;
};
declare const GlassDateReel: import("svelte").Component<GlassDateReelProps, {}, "value">;
type GlassDateReel = ReturnType<typeof GlassDateReel>;
export default GlassDateReel;
