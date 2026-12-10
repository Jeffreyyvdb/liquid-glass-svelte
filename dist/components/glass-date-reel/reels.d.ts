import type { DateInputSegmentData } from '@ui-sdk/svelte/date-input';
import { type Spring } from '../../vendor/engine';
export type GlassDateReelMode = 'datetime' | 'date' | 'time';
/**
 * The reels' geometry and motion, in rows (one row = `row` px). Measured on Arc UI's Date reel:
 * do not tune casually.
 *   angle   — a row turns the drum this far (radians: 20°)
 *   radius  — the drum's radius, in rows
 *   depth   — how far the eye is, in radii (the perspective that narrows a row as it turns away)
 *   fade    — a row's opacity is cos(angle)^fade
 *   drag    — px the finger moves for one row (about a row of the drum's arc at the band)
 *   friction — a flick glides on with velocity × e^(−friction·t), and lands on the entry it reaches
 *   spring  — a reel let go or stepped by a key settles on this spring
 *   set     — a value set from outside (the controller, a reset) turns the reels on this softer one
 *   stretch — past its first or last entry a reel follows the finger through rubberBand(d, limit, resistance)
 *   wheel   — px of a wheel's deltaY for one row, followed on a stiffer spring (`wheelSpring`)
 *   stagger — seconds between two reels setting off together (the way in, a value set from outside)
 *   intro   — rows each reel turns on its way in (one more for each reel after the first)
 *   reveal  — the reels' fade on their way in: its length, its curve, and how long after its start the reel turns
 */
export declare const DATE_REEL: {
    row: number;
    angle: number;
    radius: number;
    depth: number;
    fade: number;
    drag: number;
    friction: number;
    spring: {
        omega: number;
        zeta: number;
    };
    set: {
        omega: number;
        zeta: number;
    };
    stretch: {
        limit: number;
        resistance: number;
    };
    wheel: number;
    wheelSpring: {
        omega: number;
        zeta: number;
    };
    stagger: number;
    intro: number;
    reveal: {
        duration: number;
        ease: string;
        turn: number;
    };
};
export declare const SIDE = 5;
export declare const NODES: number;
/** Calls `change` whenever the page's language (`<html lang>`) changes: a site that switches language without a reload. */
export declare const onPageLang: (change: () => void) => () => void;
/** The fade of a reel on its way in, after the reels before it. */
export declare const fade: (order: number) => string;
export declare const mod: (a: number, n: number) => number;
export declare const pad2: (v: number) => string;
export type Type = DateInputSegmentData['type'];
/** What a reel shows: its entries (min + i × step, i < count), whether it goes round, and their names. */
export type Spec = {
    type: Type;
    min: number;
    count: number;
    step: number;
    cyclic: boolean;
    label: (value: number) => string;
};
export type Reel = {
    spec: Spec;
    /** Position in entries (fractional while it turns; a cyclic reel's may leave 0…count, its names go round). */
    pos: number;
    /** The entry the reel was last sent to (an index), and the value UI SDK holds for it. */
    target: number;
    value: number | null;
    motion: 'rest' | 'drag' | 'glide' | 'spring' | 'wheel';
    spring: Spring;
    /** The spring it settles on (DATE_REEL.spring, or DATE_REEL.set for a value set from outside). */
    pace: {
        omega: number;
        zeta: number;
    };
    /** Glide: the rate the remaining distance falls at (per second). */
    rate: number;
    /** Seconds before its motion starts (a stagger). */
    wait: number;
    /** The motion is the user's: commit the entry it lands on. */
    commit: boolean;
    wheelTarget: number;
    wheelIdle: number;
    drag: {
        y0: number;
        pos0: number;
        samples: {
            t: number;
            y: number;
        }[];
        moved: number;
        pointer: number;
    } | null;
    el: HTMLElement | null;
    drum: HTMLElement[];
    lens: HTMLElement[];
    shown: string[];
};
export declare const index: (spec: Spec, value: number) => number;
export declare const valueAt: (spec: Spec, i: number) => number;
/** The ISO value for these segments with one of them changed (empty ones take now). */
export declare function compose(segments: DateInputSegmentData[], mode: GlassDateReelMode, change: Partial<Record<Type, number>>): string;
/** Now, as the value of this mode, on the minute step. */
export declare function nowValue(mode: GlassDateReelMode, step: number): string;
/** All the reels of one picker, and the one loop that turns them. */
export declare class Reels {
    reels: Map<import("@ui-sdk/core/date-input").DateInputSegmentType, Reel>;
    raf: number;
    last: number;
    reduced: boolean;
    commit: (type: Type, value: number) => void;
    /** When a key last went down in a reel: a value that changes just after it is the key's. */
    keyAt: number;
    wake(): void;
    stop(): void;
    frame: (now: number) => void;
    /** Sends a reel to an entry on the spring, from where it is and as fast as it goes. */
    settle(reel: Reel, target: number, { commit, wait, pace }?: {
        commit?: boolean | undefined;
        wait?: number | undefined;
        pace?: {
            omega: number;
            zeta: number;
        } | undefined;
    }): void;
    /** The entry a reel would land on from where it is, going `delta` entries on (clamped when it ends). */
    land(reel: Reel, at: number): number;
    step(reel: Reel, dt: number): boolean;
    /** The reel has landed: keep its position small, and hand UI SDK the entry if the user turned it there. */
    rest(reel: Reel): boolean;
    /** Lays the reel's rows on the drum: up and down a circle, narrowed by perspective, faded as they turn away. */
    draw(reel: Reel): void;
}
/** The names of a type's entries in this locale. */
export declare function specOf(segment: DateInputSegmentData, locale: string | undefined, step: number, years: [number, number]): Spec;
/** The segments as the reels last saw them (for composing a value from a key the reel took over). */
export declare function reelSegments(reels: Reels): DateInputSegmentData[];
