import type { CarouselController } from '@ui-sdk/svelte/carousel';
type Ref<T> = {
    current: T;
};
/** The look, in numbers (Arc UI's Carousel). */
export declare const CAROUSEL: {
    /** A slide one whole step from the middle: its scale and its opacity. Further ones stay there. */
    scale: number;
    dim: number;
    /** A dot and the current one's bar: their width (px), and how long and on what curve one becomes the other (Chánh Đại's Apple Carousel). */
    dot: number;
    bar: number;
    /** The same in a carousel narrower than `narrow` (px), where the controls are 32 px and not 48. */
    small: {
        dot: number;
        bar: number;
    };
    narrow: number;
    morph: string;
    /** A press that moves less than this (px) is a tap: on a neighbour, it brings that slide to the middle. */
    slop: number;
    /** The ends of the window, where the slides blur and fade: how wide each is, the blur at the very edge (px), and in how many layers it gets there. (`fade` on GlassCarouselSlides takes the first two in an object; tried out in /carousel-lab.) */
    edge: string;
    blur: number;
    layers: number;
    /**
     * The glass on the ends (`bend`), in shares of a slide's width. The law is that of HorizonX's
     * Glass Edge Slider; the numbers are ours, set in /carousel-lab on 2026-12-10 (theirs: push
     * 0.38, reach 0.132, swell 0.31, swellReach 0.157, bow 0.04, and no split): a long, soft push,
     * a little stronger along the middle line, a lighter swell over a longer way, and the colours parted a quarter wider than the push.
     * How far the edge pushes what is under it towards the middle (`push`) and over what length that
     * falls to 1/e (`reach`); how much taller a slide is at the very edge (`swell`) and that one's
     * length (`swellReach`); how much stronger the push is along the middle line than at the slides'
     * top and bottom (`bow`); and how deep the glass is, in reaches (`depth`): there the bend is
     * nothing. A window with less room beside its middle slide than
     * that gets a shallower glass of the same shape. `split` is ours: how far the glass parts the
     * colours, as a share of the push (red is pushed that much more, blue that much less; 0: not at
     * all). Tuned in /carousel-lab.
     */
    bend: {
        push: number;
        reach: number;
        swell: number;
        swellReach: number;
        bow: number;
        depth: number;
        split: number;
    };
    /** How long the slides go on being read after the last time they were seen to move (ms): a spring's slow end falls within it. */
    watch: number;
    /**
     * How softly the row comes to a slide it was sent to (a dot, a neighbour tapped, an arrow key,
     * the rotation): a critically damped spring of this many rad/s, which is the step of HorizonX's
     * Glass Edge Slider, read off its running preview on 2026-12-10 (the place it hands its shader,
     * frame by frame over three steps: 5.0 fits it to 0.0004 of a card). UI SDK's own spring to a
     * slide is 18.5 (a response of 0.34 s) and is not ours to set, so the row is only shown gliding: see GlassCarouselSlides.
     * A drag let go keeps UI SDK's spring.
     */
    glide: number;
    /**
     * How the play button and the pill of dots arrive, the first time the carousel is seen: one
     * body, from `rise` px below, on `spring`; once that has `part` of its way left (0–1), the
     * button buds off the pill's end. That part is GlassSearch's, to the number: the
     * engine's BUD and SPRINGS.bud*, and how the icon comes with the droplet (`icon`: it begins
     * when the droplet is `from` of the way out and is all there at `to`, fading up, growing from
     * `scale` × its size and clearing out of `blur` px).
     */
    arrive: {
        rise: number;
        spring: {
            omega: number;
            zeta: number;
        };
        part: number;
        icon: {
            from: number;
            to: number;
            scale: number;
            blur: number;
        };
    };
};
/** The window fades to nothing over each end, `edge` wide (the top and the bottom of a vertical one). */
export declare const fadeOf: (edge: string, vertical: boolean) => string;
export declare const CAROUSEL_CSS: string;
/** The side room that puts a slide in the middle of the carousel; the controls line up with that slide's edges. */
export declare const ROOM = "px-[calc((100cqw-var(--glass-carousel-slide))/2)]";
/** The same above and below, in a vertical carousel. */
export declare const ROOM_UPRIGHT = "py-[calc((100cqh-var(--glass-carousel-slide))/2)]";
export type SlidesRefs = {
    viewportRef: Ref<HTMLElement | null>;
    contentRef: Ref<HTMLElement | null>;
    frameRef: Ref<HTMLElement | null>;
    startRef: Ref<HTMLCanvasElement | null>;
    endRef: Ref<HTMLCanvasElement | null>;
};
/**
 * The body of GlassCarouselSlides' effect, upstream's lines: it reads where the slides are while
 * they move and writes each one's size and dimness from that. Returns the cleanup. `redraw` is
 * handed a function that draws again when nothing has moved (the glass's numbers changed).
 */
export declare function bindSlides({ viewportRef, contentRef, frameRef, startRef, endRef }: SlidesRefs, tuned: Ref<typeof CAROUSEL.bend>, redraw: Ref<(() => void) | null>, controller: CarouselController, bent: boolean, vertical: boolean): (() => void) | undefined;
/**
 * The row under the slides, as wide as the slide in the middle: play, the dots, and previous and next
 * at its end. Where the controls need more than the slide's width (many dots under a narrow slide)
 * the row is as wide as they are, as far out on one side of the slide as on the other.
 * Beside a vertical carousel the controls are columns at the middle of its height, what is in
 * one as near the next as in the row: with nothing in it, play over the dots at the slides'
 * start and up over down at their end. With children it is
 * one such column, on the side you write it on: before the slides at their start, after them at
 * their end.
 */
export declare const COLUMN = "relative z-[1] flex shrink-0 flex-col items-center justify-center gap-2 self-center [@container(max-height:340px)]:gap-1";
export type ArrivalStage = 'merged' | 'apart' | 'done';
/** The body whose glass draws the droplet: the pill of dots, or the steps' own (Twin). */
export declare const bodyOf: (steps: boolean) => "[data-glass-carousel-twin]" | "[role=tablist][data-glass-host]";
/**
 * The body of Arrives' effect, upstream's lines: the controls are not there until they are first
 * seen, then come up from below, and the play button buds off the pill. Returns the cleanup.
 */
export declare function bindArrival(ref: Ref<HTMLElement | null>, over: Ref<boolean>, budding: Ref<boolean>, steps: boolean, setStage: (stage: ArrivalStage) => void): (() => void) | undefined;
/**
 * The body of Arrives' layout effect, upstream's lines: the stand-in is put exactly where the
 * button is, and the glass that draws it is told.
 */
export declare function placeDroplet(ref: Ref<HTMLElement | null>, steps: boolean): void;
export declare const PILL = "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900";
/** A control: the kit's GlassButton, `lg`, as a 48 px disc (32 px in a carousel under 420 px wide, where the row would not fit). */
export declare const DISC = "size-12! px-0! @max-[420px]:size-8! @max-[420px]:[&_svg]:size-3.5 [-webkit-tap-highlight-color:transparent]";
/** The same beside a vertical carousel, where it is height the column may be short of: 32 px in a carousel under 420 px tall. */
export declare const DISC_UPRIGHT = "size-12! px-0! [@container(max-height:420px)]:size-8! [@container(max-height:420px)]:[&_svg]:size-3.5 [-webkit-tap-highlight-color:transparent]";
export declare const OVER = "z-[1]";
/**
 * How an icon comes with its droplet, as GlassSearch's do: `--glass-drop-out` is how far out the
 * droplet is, written by the glass on the droplet's element (CAROUSEL.arrive.icon).
 */
export declare const rides: () => string;
export declare const PLAY: string[];
export declare const PAUSE: string[];
export {};
