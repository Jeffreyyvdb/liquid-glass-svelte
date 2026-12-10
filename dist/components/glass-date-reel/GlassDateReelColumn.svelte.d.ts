import type { DateInputSegmentData } from '@ui-sdk/svelte/date-input';
import { type GlassDateReelMode, type Reels } from './reels';
type $$ComponentProps = {
    segment: DateInputSegmentData;
    disabled: boolean;
    readOnly: boolean;
    order: number;
    reels: Reels;
    locale: string | undefined;
    step: number;
    years: [number, number];
    mode: GlassDateReelMode;
    ctl: {
        setValue: (value: string | null) => boolean;
    };
    height: number;
    playing: boolean;
};
declare const GlassDateReelColumn: import("svelte").Component<$$ComponentProps, {}, "">;
type GlassDateReelColumn = ReturnType<typeof GlassDateReelColumn>;
export default GlassDateReelColumn;
