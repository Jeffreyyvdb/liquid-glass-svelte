export type GlassSlideState = 'idle' | 'pending' | 'success';
export type GlassSlideSize = 'sm' | 'md' | 'lg' | 'xl';
/** The thumb is designed 80 units tall; the optics are scaled to the slider's 120-unit lens. */
export declare const OPTION_UNITS = 80;
/**
 * A flick confirms too: let go while the thumb still moves forward at least `speed` px per ms
 * (over the last `window` ms of the drag) and is past `from` of the way, and it confirms as if
 * dragged to the end. Slower, or short of `from`, it goes back home.
 */
export declare const FLICK: {
    speed: number;
    from: number;
    window: number;
};
export declare const OPTICS: number;
/** The lens swells evenly while it is held or travels, so the thumb stays round. */
export declare const SWELL = 0.12;
/** Speed stretches the thumb along its travel, like a drop: up to +20 % wide, −12 % tall. */
export declare const STRETCH_W = 0.2;
export declare const STRETCH_H = 0.12;
/** The fill's tail follows the thumb about 90 ms behind and overshoots it by a hair as it lands. */
export declare const TAIL: {
    omega: number;
    zeta: number;
};
/** The bridge between the tail and the thumb pinches in by this share of their distance, up to this share of the thumb's radius. */
export declare const NECK_SLOPE = 0.2;
export declare const NECK_PINCH = 0.74;
/** The track swells around the held thumb like a membrane: a bell this share of the track's height tall… */
export declare const BULGE = 0.043;
/** …this many thumb radii wide, growing by up to this share with the thumb's speed… */
export declare const BULGE_REACH = 1.35;
export declare const BULGE_SPEED = 0.8;
/** …on an underdamped spring, so its edge wobbles once as it settles. */
export declare const MEMBRANE: {
    omega: number;
    zeta: number;
};
/** A thumb that lands past the end takes the track's end with it, by this share of its way… */
export declare const RUBBER_TRACK = 0.78;
/** …but neither end of the track ever reaches further out than this (px), however hard the pull. */
export declare const OVERFLOW = 16;
/** Pushed against the start the thumb leans into the wall: the wall gives this share of its way (up to the thumb's inset). */
export declare const WALL_GIVE = 0.75;
/**
 * Landing against the start (not pushed there by a finger) the thumb squashes instead of passing
 * the wall: narrower by this share per thumb width it pushes in, at most this share, and taller
 * by this share of that.
 */
export declare const SQUASH_RATE = 1.15;
export declare const SQUASH = 0.2;
export declare const SQUASH_TALL = 0.6;
/** With `mirror`, the thumb's mark glows while the glass is clear: a faint white light, just around itself. */
export declare const MARK_GLOW = "transition-[filter] duration-200 [[data-glass-traveling]_&]:[filter:drop-shadow(0_0_5px_rgb(255_255_255/0.35))]";
/** The fill swells with the track, by this share of the track's bell. */
export declare const FILL_BULGE = 0.8;
/** Reaching this far (px) out from under the thumb, the fill is fully shown. */
export declare const FILL_SHOWN = 6;
/** The track's and the fill's shape at rest: their boxes are 8 px taller on both sides, to leave the swell room. */
export declare const REST = "inset(8px 0 round 999px)";
/** Holding Space or Enter glides the thumb to the end in this many seconds. */
export declare const HOLD_SECONDS = 0.9;
/** Milliseconds between two idle nudges. */
export declare const HINT_EVERY = 4200;
/**
 * The label's shimmer (motion-primitives' Text Shimmer, at its defaults): the label is dim, and a
 * band of light reaching `spread` px per letter to either side of its middle crosses it from left
 * to right every `seconds`, from a quarter of the label's width before it to a quarter past it.
 * The reference moves a gradient clipped to the text, which is painted again on every frame. Here
 * the lit label lies under a mask of the band's shape, and the mask and the label move against each
 * other by `reach` % of the label's width to either side (the `75%` in their classes, where they
 * wait): two transforms, which need no painting.
 */
export declare const SHIMMER: {
    seconds: number;
    spread: number;
    reach: number;
};
export declare const bandOf: (letters: number) => string;
/** Once confirmed, the spinner takes the chevron's place when the track is this far drawn in. */
export declare const SPIN_AT = 0.6;
export declare const SPIN: {
    omega: number;
    zeta: number;
};
/** On a success the white disc dissolves into the fill's colour… */
export declare const DISSOLVE: {
    omega: number;
    zeta: number;
};
/** …and the chevron's three points travel to the check's. */
export declare const MORPH: {
    omega: number;
    zeta: number;
};
/**
 * A custom `icon` cannot bend into the check: the two swap in place instead. The one that leaves
 * shrinks to this scale, blurs by this many px and fades, while the other comes in the same way
 * reversed, both at once and in about 0.3 s.
 */
export declare const SWAP: {
    omega: number;
    zeta: number;
};
export declare const SWAP_SCALE = 0.25;
export declare const SWAP_BLUR = 4;
/** Opening again, the dissolved disc stays until the track is this far drawn in, and the thumb waits at the end until it is this close to open. */
export declare const REFORM = 0.75;
export declare const REOPEN = 0.09;
/**
 * As the check appears the thumb swells and settles, as a button does under the pointer: by this
 * share of its width at most, on the button's own two springs (a kick that peaks at about 1 on each).
 */
export declare const POP = 0.12;
export declare const POP_KICK_X = 29;
export declare const POP_KICK_Y = 18.7;
/** The track counts as drawn in around the thumb from here on (0–1 of the way): a success shows only then. */
export declare const DRAWN = 0.99;
/** The track draws into the thumb, and opens out of it again, in one glide that does not rebound. */
export declare const DRAW: {
    omega: number;
    zeta: number;
};
/** Once the track is open again the thumb flies home, quicker than an early release springs back. */
export declare const HOME: {
    omega: number;
    zeta: number;
};
export declare const sizes: Record<GlassSlideSize, {
    host: string;
    thumb: string;
    fill: string;
    label: string;
    copy: string;
}>;
export declare const svg: {
    readonly viewBox: "0 0 24 24";
    readonly fill: "none";
    readonly stroke: "currentColor";
    readonly 'stroke-linecap': "round";
    readonly 'stroke-linejoin': "round";
};
export declare const CHEVRON: number[];
export declare const CHECK: number[];
export declare const markPath: (k: number) => string;
export type Controller = {
    unlock: () => void;
    wake: () => void;
};
type Ref<T> = {
    current: T;
};
/** What the gesture reads, always the latest (upstream's `live` ref). */
export type SlideLive = {
    run: () => void;
    threshold: number;
    hint: boolean;
    disabled: boolean;
    state: GlassSlideState;
    fill: boolean;
    mirror: boolean;
    shimmers: boolean;
};
/** The body of upstream's GlassSlideToConfirm effect, unchanged from `const root` down: builds the glass on the track and returns its cleanup. */
export declare function buildSlide(rootRef: Ref<HTMLDivElement | null>, canvasRef: Ref<HTMLCanvasElement | null>, live: Ref<SlideLive>, controller: Ref<Controller | null>): (() => void) | undefined;
export {};
