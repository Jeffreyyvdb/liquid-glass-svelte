import type { DateInputSegmentData } from '@ui-sdk/svelte/date-input';
import { type GlassDateReelMode, type Reels } from './reels';
type $$ComponentProps = {
    segments: DateInputSegmentData[];
    disabled: boolean;
    readOnly: boolean;
    reels: Reels;
    locale: string | undefined;
    step: number;
    years: [number, number];
    mode: GlassDateReelMode;
    ctl: {
        setValue: (value: string | null) => boolean;
    };
    playing: boolean;
    segmentsRef: {
        current: DateInputSegmentData[];
    };
};
declare const GlassDateReelRow: import("svelte").Component<$$ComponentProps, {}, "">;
type GlassDateReelRow = ReturnType<typeof GlassDateReelRow>;
export default GlassDateReelRow;
