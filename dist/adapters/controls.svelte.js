/**
 * Liquid Glass on controls you already have: a bits-ui (or any) switch gets the kit Switch's knob,
 * track and lens; a role="slider" the RangeSlider's track and glass thumb; a progress bar a glass
 * track; a segmented control or a single-choice toggle group the travelling lens of GlassTabs. Each
 * is an attachment on your own element, so its markup, ARIA, handlers and form value stay yours;
 * the glass is a canvas put in as the element's first child.
 *
 * The controls draw nothing without WebGL2, so the element keeps its own look until the first
 * glass frame is drawn (`data-glass-ready`), and for good if none ever is: only then does the CSS
 * below hide the thumb, the track or the fill it draws itself.
 *
 * Every switch, slider and track canvas is drawn by the controls' one shared WebGL2 renderer
 * (`useGlassCanvas`), and every lens by the glass engine: a page of fifty switches is fifty small
 * 2D canvases and still two WebGL2 contexts.
 *
 * Colours: a switch and a track fill with the host's `--glass-fill`, else `--primary`, else the
 * kit's accent; a slider fills with the host's text colour.
 */
import { untrack } from 'svelte';
import { getGlassEngine, stepSpring } from '../vendor/engine';
import { drawTrack, scaleOptics } from '../vendor/controls/glass/draw';
import { PRESS, pressedLens, saturate, sliderOptics } from '../vendor/controls/glass/physics';
import { useGlassCanvas } from '../controls/glass/glass-canvas.svelte';
import { glass, injectGlassCss } from '../core/glass-layer.svelte';
import { glassLens } from '../core/glass-lens.svelte';
import { keepFocusRing } from './focus-ring';
const CSS = `
[data-glass-control]>canvas[data-glass-canvas]{position:absolute;max-width:none;pointer-events:none}
[data-glass-switch][data-glass-ready]{touch-action:pan-y;background-color:transparent!important;border-color:transparent!important}
[data-glass-switch][data-glass-ready]>:not(canvas){visibility:hidden}
[data-glass-slider][data-glass-ready]>:not(canvas),[data-glass-track][data-glass-ready]>:not(canvas){visibility:hidden}
[data-glass-track][data-glass-ready]{overflow:visible!important;background-color:transparent!important}
[data-glass-segments]{position:relative;isolation:isolate}
[data-glass-segments]>[data-glass-thumb]{visibility:hidden}
[data-glass-segments]>[data-state=on]{background-color:transparent!important;box-shadow:none!important}
[data-glass-segments]>[role=radio],[data-glass-segments]>[role=tab]{position:relative;isolation:isolate}
`;
function styles() {
    injectGlassCss('liquid-glass-controls', CSS);
    keepFocusRing();
}
/**
 * The glass of one control: its canvas, its box (border box, and the border the canvas is placed
 * inside of), the element marked while it is on, and `data-glass-ready` from its first frame on.
 * `build` makes the view from the box; it runs inside an effect, so it may make effects of its own.
 */
function control(root, mark, build) {
    styles();
    // Measured by the observer, whose first report comes after layout and before the first paint:
    // until then the box is empty and the renderer draws nothing.
    let box = $state({ w: 0, h: 0, left: 0, top: 0 });
    root.setAttribute('data-glass-control', '');
    root.setAttribute(mark, '');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('data-glass-canvas', '');
    root.prepend(canvas);
    const view = build(() => box, () => {
        if (box.w > 0 && box.h > 0 && !root.hasAttribute('data-glass-ready'))
            root.setAttribute('data-glass-ready', '');
    });
    const observer = new ResizeObserver(([entry]) => {
        const [size] = entry.borderBoxSize;
        box = { w: size.inlineSize, h: size.blockSize, left: root.clientLeft, top: root.clientTop };
    });
    observer.observe(root);
    $effect(() => view.place(canvas));
    const release = view.canvas(canvas);
    return () => {
        release?.();
        observer.disconnect();
        canvas.remove();
        for (const name of ['data-glass-control', mark, 'data-glass-ready'])
            root.removeAttribute(name);
    };
}
/** A colour the canvas can paint: the element's own custom property, else the kit's. */
function colourOf(el, property, fallback) {
    return getComputedStyle(el).getPropertyValue(property).trim() || fallback;
}
// ── Switch ───────────────────────────────────────────────────────────────────────────────────────
/** The kit Switch's design units: a 60-unit track, a 51-unit knob, and its canvas's margins. */
const SWITCH = {
    trackH: 60,
    knobH: 51,
    pad: 4.5,
    /** How far the knob travels, as a share of the track's length (the kit's 47 of 137). */
    travel: 47 / 137,
    margin: { x: 60, top: 50, bottom: 130 },
    lensScale: 1.55,
    refraction: 26,
    bounce: 0.3,
    /** Let go while the knob still moves this fast (px per ms, over the last `window` ms) and it goes the way it was flicked. */
    flick: { speed: 0.11, window: 80 }
};
/**
 * On a switch (a bits-ui Switch.Root, say): the kit Switch's look and feel, at the size you give it.
 * The knob swells into a clear lens while held and while it crosses; it can be dragged or flicked
 * across. Every change still goes through the switch: a press that should flip the switch lets
 * the switch's own click through, one that should not (dragged back, flicked back) stops that click.
 */
export function glassSwitch(read) {
    return (root) => control(root, 'data-glass-switch', (box, ready) => switchView(root, read, box, ready));
}
function switchView(root, read, box, ready) {
    const { trackH, knobH, pad, margin, lensScale } = SWITCH;
    const geometry = $derived.by(() => {
        const { w, h } = box();
        const unit = Math.max(h, 1) / trackH;
        const length = w / unit;
        const travel = length * SWITCH.travel;
        return { unit, length, travel, knob: { w: length - pad * 2 - travel, h: knobH } };
    });
    const on = () => (read().checked ? 1 : 0);
    const sim = {
        pos: { x: untrack(on), v: 0 },
        press: { x: 0, v: 0 },
        pressed: false,
        dragPos: null
    };
    const rtl = () => getComputedStyle(root).direction === 'rtl';
    const { canvas, invalidate } = useGlassCanvas(() => {
        const { unit, length, travel, knob } = geometry;
        return {
            width: (length + margin.x * 2) * unit,
            height: (trackH + margin.top + margin.bottom) * unit,
            unit,
            cursorLight: true,
            step(dt, reduced) {
                const target = sim.dragPos ?? on();
                if (reduced) {
                    sim.pos = { x: target, v: 0 };
                    sim.press = { x: sim.pressed ? 1 : 0, v: 0 };
                    return false;
                }
                // The knob swells into the clear lens while it crosses the track, then settles.
                const crossing = sim.dragPos === null && Math.abs(sim.pos.x - target) > 0.08;
                const a = sim.dragPos !== null
                    ? stepSpring(sim.pos, target, { omega: 40, zeta: 1 }, dt)
                    : stepSpring(sim.pos, target, { omega: 15, zeta: 1 - SWITCH.bounce }, dt);
                const b = stepSpring(sim.press, sim.pressed || crossing ? 1 : 0, PRESS, dt);
                return a || b;
            },
            draw(bg, _fg, tokens) {
                ready();
                drawTrack(bg, {
                    x: margin.x * unit,
                    y: (margin.top + trackH / 2) * unit,
                    length: length * unit,
                    height: trackH * unit,
                    fillEnd: (margin.x + length) * unit,
                    track: tokens.track,
                    accent: colourOf(root, '--glass-fill', colourOf(root, '--primary', tokens.accent)),
                    fillOpacity: saturate(sim.pos.x)
                });
                const k = (knobH * lensScale) / 120;
                const optics = {
                    ...scaleOptics(sliderOptics, k),
                    refraction: SWITCH.refraction,
                    cornerRadius: 999
                };
                const lens = pressedLens(sim.press.x, knob, { w: knob.w * lensScale, h: knob.h * lensScale }, 1, optics);
                const along = rtl() ? 1 - sim.pos.x : sim.pos.x;
                return {
                    ...lens,
                    x: margin.x + pad + knob.w / 2 + along * travel,
                    y: margin.top + trackH / 2,
                    stretchX: 1,
                    stretchY: 1,
                    shiftX: 0,
                    // The resting knob stays a white pill in both themes.
                    frostCenter: '#ffffff',
                    frostEdge: '#e9ebef'
                };
            }
        };
    }, () => [read().checked, geometry]);
    // One pointer at a time, and where it has been lately: a flick decides, whatever the knob's place.
    let drag = null;
    /** What the click that follows this press does: flip (the switch's own) or nothing. */
    let stopClick = false;
    const localX = (e) => e.clientX - root.getBoundingClientRect().left;
    const down = (e) => {
        // Until the glass is drawn (and for good without WebGL2) the switch's own thumb shows, which
        // does not follow a drag: a press is then the plain click it always was.
        if (read().disabled || e.button !== 0 || drag || !root.hasAttribute('data-glass-ready'))
            return;
        root.setPointerCapture(e.pointerId);
        stopClick = false;
        sim.pressed = true;
        drag = {
            id: e.pointerId,
            startX: localX(e),
            startPos: on(),
            moved: false,
            trail: [{ x: localX(e), t: e.timeStamp }]
        };
        invalidate();
    };
    const move = (e) => {
        const d = drag;
        if (!d || e.pointerId !== d.id)
            return;
        d.trail.push({ x: localX(e), t: e.timeStamp });
        while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > SWITCH.flick.window)
            d.trail.shift();
        const dx = localX(e) - d.startX;
        if (!d.moved && Math.abs(dx) < 3)
            return;
        d.moved = true;
        const { unit, travel } = geometry;
        sim.dragPos = saturate(d.startPos + (rtl() ? -dx : dx) / (travel * unit));
        invalidate();
    };
    const up = (e) => {
        const d = drag;
        if (!d || e.pointerId !== d.id)
            return;
        drag = null;
        sim.pressed = false;
        const dragged = sim.dragPos;
        sim.dragPos = null;
        invalidate();
        // Taken by the browser (a scroll, a system gesture): no click follows, nothing flips.
        if (e.type === 'pointercancel')
            return;
        const first = d.trail[0];
        const span = e.timeStamp - first.t;
        const speed = span > 0 && span <= SWITCH.flick.window * 2
            ? ((localX(e) - first.x) / span) * (rtl() ? -1 : 1)
            : 0;
        const next = !d.moved
            ? !read().checked
            : Math.abs(speed) >= SWITCH.flick.speed
                ? speed > 0
                : (dragged ?? 0) > 0.5;
        stopClick = next === read().checked;
        // A click that never comes (let go off the switch on some browsers) must not eat a later one.
        if (stopClick)
            setTimeout(() => (stopClick = false), 400);
    };
    const click = (e) => {
        if (!stopClick)
            return;
        stopClick = false;
        e.stopImmediatePropagation();
        e.preventDefault();
    };
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    root.addEventListener('click', click, { capture: true });
    $effect(() => () => {
        root.removeEventListener('pointerdown', down);
        root.removeEventListener('pointermove', move);
        root.removeEventListener('pointerup', up);
        root.removeEventListener('pointercancel', up);
        root.removeEventListener('click', click, { capture: true });
    });
    return {
        canvas,
        place(el) {
            const { unit, length } = geometry;
            const { left, top } = box();
            el.style.left = `${-margin.x * unit - left}px`;
            el.style.top = `${-margin.top * unit - top}px`;
            el.style.width = `${(length + margin.x * 2) * unit}px`;
            el.style.height = `${(trackH + margin.top + margin.bottom) * unit}px`;
        }
    };
}
// ── Slider ───────────────────────────────────────────────────────────────────────────────────────
/** The kit RangeSlider's design units: its track, the held lens and the resting thumb, its margins. */
const SLIDER = {
    track: 32,
    lens: { w: 245, h: 120 },
    rest: { w: 132, h: 68 },
    lead: 22,
    margin: { x: 80, top: 80, bottom: 220 },
    smoothing: 30,
    stretch: 3
};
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
export function glassSlider(fraction, { playback = false } = {}) {
    return (root) => control(root, 'data-glass-slider', (box, ready) => sliderView(root, fraction, box, ready, playback));
}
function sliderView(root, fraction, box, ready, playback) {
    const { track, lens: held, rest, margin } = SLIDER;
    const geometry = $derived.by(() => {
        const { w, h } = box();
        const unit = Math.max(h, 1) / rest.h;
        return { unit, length: Math.max(w / unit, 1) };
    });
    const value = () => saturate(fraction());
    const sim = {
        value: { x: untrack(value), v: 0 },
        press: { x: 0, v: 0 },
        stretch: 0,
        pressed: false
    };
    let finger = -1;
    const glassCenter = (length) => {
        const lens = pressedLens(sim.press.x, rest, held, 1, sliderOptics);
        const pc = saturate(sim.press.x);
        const inset = lens.hx * (1 - 0.44 * pc);
        return {
            lens,
            x: Math.min(length - inset, Math.max(inset, sim.value.x * length - SLIDER.lead * pc))
        };
    };
    const { canvas, invalidate } = useGlassCanvas(() => {
        const { unit, length } = geometry;
        const { w } = box();
        return {
            width: w + margin.x * 2 * unit,
            height: (margin.top + margin.bottom) * unit,
            unit,
            cursorLight: true,
            step(dt, reduced) {
                const target = value();
                if (reduced) {
                    sim.value = { x: target, v: 0 };
                    sim.press = { x: sim.pressed ? 1 : 0, v: 0 };
                    sim.stretch = 0;
                    return false;
                }
                // A step too small to see as movement is taken at once, without the spring.
                if (playback && !sim.pressed)
                    sim.value = { x: target, v: 0 };
                else if (!sim.pressed &&
                    sim.value.v === 0 &&
                    Math.abs(target - sim.value.x) * length * unit < 2)
                    sim.value.x = target;
                const moving = stepSpring(sim.value, target, { omega: SLIDER.smoothing, zeta: 1 }, dt);
                const speed = sim.value.v * length;
                const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * SLIDER.stretch));
                sim.stretch += (stretch - sim.stretch) * Math.min(1, dt * 18);
                const pressing = stepSpring(sim.press, sim.pressed ? 1 : 0, PRESS, dt);
                return moving || pressing || Math.abs(sim.stretch) > 1e-4;
            },
            draw(bg, _fg, tokens) {
                ready();
                drawTrack(bg, {
                    x: margin.x * unit,
                    y: margin.top * unit,
                    length: w,
                    height: track * unit,
                    fillEnd: (margin.x + sim.value.x * length) * unit,
                    track: tokens.track,
                    // A slider fills with its own text colour, as iOS fills a seek bar; the tint is for taps.
                    accent: getComputedStyle(root).color
                });
                const { lens, x } = glassCenter(length);
                return {
                    ...lens,
                    x: margin.x + x,
                    y: margin.top,
                    stretchX: 1 + Math.abs(sim.stretch),
                    stretchY: 1 - Math.abs(sim.stretch) * 0.45,
                    shiftX: sim.stretch * -60,
                    frostCenter: '#ffffff',
                    frostEdge: '#e9ebef'
                };
            }
        };
    }, () => [value(), geometry]);
    const down = (e) => {
        if (e.button !== 0 || finger !== -1)
            return;
        finger = e.pointerId;
        sim.pressed = true;
        invalidate();
    };
    const up = (e) => {
        if (e.pointerId !== finger)
            return;
        finger = -1;
        sim.pressed = false;
        invalidate();
    };
    root.addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    $effect(() => () => {
        root.removeEventListener('pointerdown', down);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
    });
    return {
        canvas,
        place(el) {
            const { unit } = geometry;
            const { w, h } = box();
            el.style.left = `${-margin.x * unit}px`;
            el.style.top = `${h / 2 - margin.top * unit}px`;
            el.style.width = `${w + margin.x * 2 * unit}px`;
            el.style.height = `${(margin.top + margin.bottom) * unit}px`;
        }
    };
}
// ── Progress ─────────────────────────────────────────────────────────────────────────────────────
/** A read-only bar's glass: a clear tube this many px taller than the bar, around it. */
const TUBE = { rim: 3, margin: { x: 8, top: 10, bottom: 18 } };
/**
 * On a read-only progress bar's track: the bar drawn beneath a still tube of clear glass, filled in
 * the host's `--glass-fill` (else `--primary`) up to `fraction`. The host keeps its own track and
 * fill, hidden, and the value it carries for assistive tech.
 */
export function glassTrack(fraction) {
    return (root) => control(root, 'data-glass-track', (box, ready) => trackView(root, fraction, box, ready));
}
function trackView(root, fraction, box, ready) {
    const { rim, margin } = TUBE;
    const { canvas } = useGlassCanvas(() => {
        const { w, h } = box();
        const tube = { w, h: h + rim * 2 };
        return {
            width: w + margin.x * 2,
            height: h + margin.top + margin.bottom,
            unit: 1,
            draw(bg, _fg, tokens) {
                ready();
                drawTrack(bg, {
                    x: margin.x,
                    y: margin.top + h / 2,
                    length: w,
                    height: h,
                    fillEnd: margin.x + saturate(fraction()) * w,
                    track: tokens.track,
                    accent: colourOf(root, '--glass-fill', colourOf(root, '--primary', tokens.accent))
                });
                const optics = { ...scaleOptics(sliderOptics, tube.h / 120), cornerRadius: 999 };
                return {
                    ...pressedLens(1, tube, tube, 0, optics),
                    x: margin.x + w / 2,
                    y: margin.top + h / 2,
                    stretchX: 1,
                    stretchY: 1,
                    shiftX: 0
                };
            }
        };
    }, () => fraction());
    return {
        canvas,
        place(el) {
            const { w, h, left, top } = box();
            el.style.left = `${-margin.x - left}px`;
            el.style.top = `${-margin.top - top}px`;
            el.style.width = `${w + margin.x * 2}px`;
            el.style.height = `${h + margin.top + margin.bottom}px`;
        }
    };
}
// ── Segmented controls, toggles ──────────────────────────────────────────────────────────────────
/**
 * Whether the controls' glass can draw here (WebGL2 runs, so the glass engine started). For the
 * markup that must change for it, and only that: a segmented control's lens needs a highlight
 * inside the chosen option (`data-glass-highlight`, the lens's colour and corners), and a
 * `<progress>`, which takes no children, needs a box around it for its canvas.
 */
export function glassControlsReady() {
    return getGlassEngine() !== null;
}
/**
 * On a segmented control's container (options with role="radio" or role="tab"): GlassTabs' lens,
 * which leaves the old choice, swells into clear glass across the options and settles into the
 * new one's highlight. A chosen option's own fill (bits-ui's `data-state=on`) gives way to it, and
 * so does the container's own sliding thumb, which `thumb` selects among its children.
 */
export function glassSegments(read, { thumb } = {}) {
    return (root) => {
        if (!glassControlsReady())
            return;
        styles();
        root.setAttribute('data-glass-segments', '');
        const thumbs = thumb ? [...root.querySelectorAll(`:scope > ${thumb}`)] : [];
        for (const el of thumbs)
            el.setAttribute('data-glass-thumb', '');
        const release = glassLens(read)(root);
        return () => {
            release?.();
            for (const el of thumbs)
                el.removeAttribute('data-glass-thumb');
            root.removeAttribute('data-glass-segments');
        };
    };
}
/** On a lone toggle: a clear glass button while it is pressed, its own look while it is not. */
export function glassPressed(pressed) {
    return (el) => (pressed() ? glass({ material: 'clear' })(el) : undefined);
}
