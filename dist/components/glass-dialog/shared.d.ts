import type { GlassOptics } from '../../core/glass-layer.svelte';
export declare const DIM = 0.3;
/**
 * The pane's own glass, tuned over a page of text, and the glass of every surface that opens
 * over the page (GlassPopup's surfaces have the same values): Card's saturation with a 60% tint
 * (white, or black on a dark page), a 10.25 px frost that lets 11% of the sharp page through
 * and is a little heavier at the rim, a bend that stays close to the edge, and a 0.3 px line:
 * black at 8% on light glass, white at 79% on dark.
 */
export declare const TINT = 0.6;
export declare const BLUR = 10.25;
export declare const PANE: GlassOptics;
export declare const PANE_DARK: {
    tintColor: string;
    borderColor: string;
    borderAlpha: number;
};
/**
 * The pane's way in and out. It only fades and grows about its own middle, so the page the glass
 * pictured behind it is the page behind it at every size. In: up from 92% on a spring
 * (omega 16, zeta 0.6, sampled over 0.6 s), so it lands a little past its size and settles,
 * while it fades up. Out: it sinks to 97% and goes, in a quarter of the time.
 */
export declare const MOTION = "[transition:opacity_.2s_ease-out,scale_.6s_linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1)] data-[starting-style]:scale-[0.92] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:[transition:opacity_.15s_cubic-bezier(0.23,1,0.32,1),scale_.15s_cubic-bezier(0.23,1,0.32,1)] motion-reduce:scale-100!";
/**
 * The pane's layout, measured on Apple's alert: the title and message 22 px in from the edge,
 * the buttons 14 px, 48 px tall capsules 10 px apart, and corners of 14 + 24 = 38 px. An alert
 * is narrower than a dialog (20rem, a phone's alert), a dialog leaves room for a form (28rem).
 */
export declare const PANE_LAYOUT = "flex-col gap-4 rounded-[38px] px-[22px] pt-[23px] pb-3.5";
export declare const WIDTH: {
    dialog: string;
    alert: string;
};
/** The buttons inside the pane: capsules as tall as a finger needs. */
export declare const ACTION = "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-40 data-[pending]:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0";
/**
 * Apple's system colours (iOS 26): the main action in systemBlue, white words on it, and a
 * destructive answer in systemRed words on the soft button. Each has its dark-mode value.
 */
export declare const LOOK: {
    quiet: string;
    solid: string;
    destructive: string;
};
