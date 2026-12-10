import { DateInputSegment } from '@ui-sdk/svelte/date-input';
import type { ComponentProps } from 'svelte';
import type { GlassDateReelMode } from './reels';
type $$ComponentProps = {
    mode: GlassDateReelMode;
} & ComponentProps<typeof DateInputSegment>;
declare const GlassDateReelSegment: import("svelte").Component<$$ComponentProps, {}, "">;
type GlassDateReelSegment = ReturnType<typeof GlassDateReelSegment>;
export default GlassDateReelSegment;
