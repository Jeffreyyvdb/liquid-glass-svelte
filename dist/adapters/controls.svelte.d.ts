import type { Attachment } from 'svelte/attachments';
import { type GlassLensProps } from '../core/glass-lens.svelte';
export type GlassSwitchState = {
    checked: boolean;
    disabled: boolean;
};
/**
 * On a switch (a bits-ui Switch.Root, say): the kit Switch's look and feel, at the size you give it.
 * The knob swells into a clear lens while held and while it crosses; it can be dragged or flicked
 * across. Every change still goes through the switch: a press that should flip the switch lets
 * the switch's own click through, one that should not (dragged back, flicked back) stops that click.
 */
export declare function glassSwitch(read: () => GlassSwitchState): Attachment<HTMLElement>;
/**
 * On a role="slider" you draw yourself (a seek bar, a volume): the kit RangeSlider's track
 * and glass thumb, fitted to the element's box (the resting thumb is as tall as the element). The
 * element keeps its pointer handling and keys; `fraction` is where it stands, 0 to 1, and a press
 * on the element opens the thumb into the lens until it is let go.
 *
 * `playback`: the value moves by itself (a song's position). The thumb then stands where the value
 * is unless it is held, with no spring between the two: the next tick would come before a spring
 * had settled, and the renderer would draw every frame of a song for a thumb that moves a pixel a
 * second. Let go of, or sought elsewhere, it is there at once.
 */
export declare function glassSlider(fraction: () => number, { playback }?: {
    playback?: boolean;
}): Attachment<HTMLElement>;
/**
 * On a read-only progress bar's track: the bar drawn beneath a still tube of clear glass, filled in
 * the host's `--glass-fill` (else `--primary`) up to `fraction`. The host keeps its own track and
 * fill, hidden, and the value it carries for assistive tech.
 */
export declare function glassTrack(fraction: () => number): Attachment<HTMLElement>;
/**
 * Whether the controls' glass can draw here (WebGL2 runs, so the glass engine started). For the
 * markup that must change for it, and only that: a segmented control's lens needs a highlight
 * inside the chosen option (`data-glass-highlight`, the lens's colour and corners), and a
 * `<progress>`, which takes no children, needs a box around it for its canvas.
 */
export declare function glassControlsReady(): boolean;
/**
 * On a segmented control's container (options with role="radio" or role="tab"): GlassTabs' lens,
 * which leaves the old choice, swells into clear glass across the options and settles into the
 * new one's highlight. A chosen option's own fill (bits-ui's `data-state=on`) gives way to it, and
 * so does the container's own sliding thumb, which `thumb` selects among its children.
 */
export declare function glassSegments(read: () => GlassLensProps, { thumb }?: {
    thumb?: string;
}): Attachment<HTMLElement>;
/** On a lone toggle: a clear glass button while it is pressed, its own look while it is not. */
export declare function glassPressed(pressed: () => boolean): Attachment<HTMLElement>;
