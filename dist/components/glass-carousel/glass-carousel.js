// Port of upstream's `glass-carousel.tsx` (see PORTING.md). Every constant, CSS string, shader and
// function here is upstream's, unchanged: the look in numbers (CAROUSEL), the stylesheet, the glass
// on the window's two ends (`createBend`), and the bodies of its three effects as plain functions
// that take the refs and values those effects read: `bindSlides` (GlassCarouselSlides' effect),
// `bindArrival` and `placeDroplet` (Arrives' effect and its layout effect). Those bodies keep
// upstream's lines and indentation, so a diff against a newer upstream applies to them as it is.
// What differs: `rides` is a CSS string here and a style object there, `bodyOf` is the selector
// Arrives works out in its render, and what the parts read is exported. The React glue is the
// `.svelte` files beside this one.
//
// Upstream holds the carousel back ("Soon" in its docs menu, off its site and registry since
// 89df269) while it is worked on. It is ported here as it stands at the vendored commit, so expect
// it to change with a later sync.
//
// GlassCarousel — a row of slides you browse by dragging, flicking, a trackpad swipe, the arrow
// keys, or the controls under it. The current slide sits in the middle; its neighbours stay in
// view at the sides, smaller and dimmer the further they are, as a hint that there is more. Under
// the row: a pill of dots whose current one is a bar, and round buttons of glass, the kit's own
// GlassButton, for previous and next (and for play and pause, when the carousel turns by itself:
// then the bar fills as the slide's time runs).
//
// `orientation="vertical"` turns all of it: a column of slides that scrolls up and down, its
// neighbours above and below, and the controls in two columns as tall as the slide in the middle:
// play and the dots (one under the other, with a bar that fills downwards) at the slides' start,
// up and down at their end. A column has no height of its own, so
// the carousel is `height` tall (`32rem` unless you say), `slideSize` is a slide's height there
// (`min(60cqh, 308px)`: `cqh` is a share of the carousel's height) and a slide is as wide as the
// column. The ends that blur, fade and bend are then the top and the bottom, and the controls are
// 32 px in a carousel under 420 px tall, not wide.
//
// The first time a carousel is seen, its play button and its pill of dots come up from below as
// one body of glass, and the button then buds off the pill's end (its top, in a vertical
// carousel) exactly as a layer buds off GlassSearch's field: the pill's glass draws it as its own
// droplet (GlassLayer's `data-glass-drop="beside"` and `"above"`, on the engine's BUD and its bud
// springs), and once the droplet has come to rest the button's own glass takes its place
// (CAROUSEL.arrive; GlassCarouselControls).
//
//   <GlassCarousel aria-label="New in the shop">
//     <GlassCarouselSlides>
//       <GlassCarouselItem>…</GlassCarouselItem>
//       <GlassCarouselItem>…</GlassCarouselItem>
//     </GlassCarouselSlides>
//     <GlassCarouselControls />
//   </GlassCarousel>
//
// A slide is as wide as `slideSize` says (`min(72cqw, 308px)` unless you say: `cqw` is a share
// of the carousel's own width), and what it shows is its children's business: a card, a picture.
// GlassCarouselControls with nothing in it is the row described above; write its children
// yourself (GlassCarouselPlay, GlassCarouselIndicators, GlassCarouselPrevious, GlassCarouselNext)
// to leave some out or to order them differently. `interval` (ms) on the carousel adds the play
// button to that row; `defaultPlaying` starts it turning.
//
// The look and its numbers (how much a neighbour shrinks and dims, the sizes and the spacing) are
// those of Arc UI's Carousel (uiarc.dev/components/carousel, MIT, © Arc UI), read from its source.
// The dots are those of Chánh Đại's Apple Carousel (chanhdai.com/components/apple-carousel, MIT),
// read from its source too and brought to this row's 48 px (32 in a carousel under 420 px wide): a pill that holds them (here of the
// buttons' glass, as a surface), the current
// one three dots wide, its width changing over 400 ms, and a fill that runs along it from its
// start over the time a slide is shown. What moves the slides is not: here that is UI SDK's
// carousel (native scrolling and snapping, the drag and its rubber band, the keyboard, the loop,
// rotation and its pauses, ARIA), and this file only reads where the slides are, every frame they
// move, and writes each one's size and dimness from it (CAROUSEL). One thing more is ours: a
// slide the row is sent to (a dot, a neighbour, a key, the rotation) is shown arriving on a
// softer spring than UI SDK's, that of HorizonX's Glass Edge Slider (CAROUSEL.glide; the glide,
// in GlassCarouselSlides). UI SDK's spring cannot be set, so the row is left to it and the faces
// are shown behind it by what is left of the way.
//
// At the window's two ends the slides go out of focus and fade away instead of being cut off: a
// progressive blur, after Skiper UI's (Skiper 41, skiper-ui.com, by @gurvinder-singh02), in four
// layers of `backdrop-filter`, each in its own band and twice as blurred as the one inside it,
// under a mask that fades the window itself, so it needs no colour of the page behind it. The
// blur is there from Tailwind's `sm` up: on a phone a backdrop blur over a row that moves
// stutters, and the ends only fade. `fade={false}` on GlassCarouselSlides cuts the slides off;
// an object in its place says how wide an end is and how blurred at the very edge (`edge`, `blur`).
//
// `bend` on GlassCarouselSlides puts thick glass on the two ends as well, under the blur and the
// fade (or alone, with `fade={false}`): a slide that passes
// under it is pushed towards the middle, more along its middle line than at its top and bottom,
// and its colours part, as through the rim of a lens. The law of that bend (a push and a swell that both fall off
// exponentially from each edge) is that of HorizonX's Glass Edge Slider
// (horizonx.so/tools/glass-edge-slider), read off its running preview; nothing else of it is
// here. Theirs is one canvas that draws pictures; here the slides stay DOM, and only the two ends
// are drawn: each slide is pictured once (dom-snapshot.ts), a small WebGL2 canvas over each end
// draws those pictures bent, and the slides themselves are masked out under it. The bend comes
// to exactly nothing before the glass's inner end, and over the rest the glass fades into the
// slides themselves, so no line shows where the canvas meets the page. Without WebGL2, and
// while the browser has taken a canvas's context away (it hands it back: the glass is then made
// and drawn again), the ends only blur and fade. What a slide shows is pictured when it is laid
// out, resized or its content changes, and again when a picture inside it arrives: a hover state
// or a video inside a slide does not show under the glass.
// Needs @ui-sdk/core and @ui-sdk/svelte. MIT — https://github.com/bilalgursen/liquid-glass
import { followGlass } from '../../core/glass-layer.svelte';
import { drawDom } from '../../vendor/dom-snapshot';
import { BUD, SPRINGS, getGlassEngine, stepSpring } from '../../vendor/engine';
/** The look, in numbers (Arc UI's Carousel). */
export const CAROUSEL = {
    /** A slide one whole step from the middle: its scale and its opacity. Further ones stay there. */
    scale: 0.9,
    dim: 0.5,
    /** A dot and the current one's bar: their width (px), and how long and on what curve one becomes the other (Chánh Đại's Apple Carousel). */
    dot: 8,
    bar: 24,
    /** The same in a carousel narrower than `narrow` (px), where the controls are 32 px and not 48. */
    small: { dot: 6, bar: 18 },
    narrow: 420,
    morph: '400ms cubic-bezier(0.645, 0.045, 0.355, 1)',
    /** A press that moves less than this (px) is a tap: on a neighbour, it brings that slide to the middle. */
    slop: 6,
    /** The ends of the window, where the slides blur and fade: how wide each is, the blur at the very edge (px), and in how many layers it gets there. (`fade` on GlassCarouselSlides takes the first two in an object; tried out in /carousel-lab.) */
    edge: 'min(20cqw, 240px)',
    blur: 16,
    layers: 4,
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
    bend: { push: 2, reach: 2, swell: 0.095, swellReach: 0.89, bow: 0.31, depth: 3.15, split: 1.255 },
    /** How long the slides go on being read after the last time they were seen to move (ms): a spring's slow end falls within it. */
    watch: 240,
    /**
     * How softly the row comes to a slide it was sent to (a dot, a neighbour tapped, an arrow key,
     * the rotation): a critically damped spring of this many rad/s, which is the step of HorizonX's
     * Glass Edge Slider, read off its running preview on 2026-12-10 (the place it hands its shader,
     * frame by frame over three steps: 5.0 fits it to 0.0004 of a card). UI SDK's own spring to a
     * slide is 18.5 (a response of 0.34 s) and is not ours to set, so the row is only shown gliding: see GlassCarouselSlides.
     * A drag let go keeps UI SDK's spring.
     */
    glide: 5,
    /**
     * How the play button and the pill of dots arrive, the first time the carousel is seen: one
     * body, from `rise` px below, on `spring`; once that has `part` of its way left (0–1), the
     * button buds off the pill's end. That part is GlassSearch's, to the number: the
     * engine's BUD and SPRINGS.bud*, and how the icon comes with the droplet (`icon`: it begins
     * when the droplet is `from` of the way out and is all there at `to`, fading up, growing from
     * `scale` × its size and clearing out of `blur` px).
     */
    arrive: { rise: 40, spring: { omega: 10, zeta: 0.8 }, part: 0.15, icon: { from: 0.7, to: 0.99, scale: 0.4, blur: 7 } },
};
/** The window fades to nothing over each end, `edge` wide (the top and the bottom of a vertical one). */
export const fadeOf = (edge, vertical) => `linear-gradient(to ${vertical ? 'bottom' : 'right'}, transparent, black ${edge}, black calc(100% - ${edge}), transparent)`;
// A vertical carousel (UI SDK's data-orientation on the carousel and its window): the same rules
// turned. The window is cut for the glass from its top and bottom, a dot grows into its bar
// downwards, the fill runs down the bar, and the small dots are for a carousel short of height. (They come after the rules they turn, and name the
// carousel, so they win where both apply.)
const UPRIGHT = '[data-glass-carousel][data-orientation=vertical]';
const UPRIGHT_CSS = `[data-glass-carousel-bent]>[data-glass-carousel-window][data-orientation=vertical]{-webkit-mask-image:linear-gradient(to bottom,transparent var(--b),black var(--m),black calc(100% - var(--m)),transparent calc(100% - var(--b)));mask-image:linear-gradient(to bottom,transparent var(--b),black var(--m),black calc(100% - var(--m)),transparent calc(100% - var(--b)))}
${UPRIGHT} [data-glass-carousel-dot]>span{width:${CAROUSEL.dot}px;height:${CAROUSEL.dot}px;transition-property:height,background-color}
${UPRIGHT} [data-glass-carousel-dot][data-selected]>span{width:${CAROUSEL.dot}px;height:${CAROUSEL.bar}px}
@container (max-height:${CAROUSEL.narrow}px){${UPRIGHT} [data-glass-carousel-dot]>span{width:${CAROUSEL.small.dot}px;height:${CAROUSEL.small.dot}px}${UPRIGHT} [data-glass-carousel-dot][data-selected]>span{width:${CAROUSEL.small.dot}px;height:${CAROUSEL.small.bar}px}}
${UPRIGHT} [data-glass-carousel-fill]{transform:scaleY(0);transform-origin:50% 0}
${UPRIGHT} [data-glass-carousel-dot][data-selected] [data-glass-carousel-fill]{transform:scaleY(1)}
@keyframes glass-carousel-fill-down{from{transform:scaleY(0)}}
${UPRIGHT}[data-playing] [data-glass-carousel-dot][data-selected] [data-glass-carousel-fill]{animation-name:glass-carousel-fill-down}
[data-glass-carousel-arriving]{opacity:0}
[data-glass-carousel-buds=dots] [data-glass-carousel-play],[data-glass-carousel-buds=steps] [data-glass-carousel-step]{opacity:0}
[data-glass-carousel]:not([data-playing]) [data-glass-carousel-bud-pause],[data-glass-carousel][data-playing] [data-glass-carousel-bud-play]{display:none}
@media (prefers-reduced-motion:reduce){${UPRIGHT} [data-glass-carousel-dot]>span{transition-property:background-color}}
`;
// The current dot is a bar, and its fill runs along it from its start while the carousel turns by
// itself, over the time a slide is shown (UI SDK's --carousel-interval on the carousel); it waits
// while the turning is paused (the pointer over the carousel, the tab hidden), and a carousel
// that stands still shows the bar full. The slides are written by GlassCarouselSlides; before it
// has read them once (the server's paint) the neighbours are already small and dim.
export const CAROUSEL_CSS = `
[data-glass-carousel-face]{transform-origin:50% 50%;will-change:scale,opacity}
[data-glass-carousel-item]:not([data-active])>[data-glass-carousel-face]{scale:${CAROUSEL.scale};opacity:${CAROUSEL.dim}}
[data-glass-carousel-item] img{-webkit-user-drag:none}
[data-glass-carousel-bent]>[data-glass-carousel-window]{--b:var(--glass-carousel-bend);--m:var(--glass-carousel-meet);-webkit-mask-image:linear-gradient(to right,transparent var(--b),black var(--m),black calc(100% - var(--m)),transparent calc(100% - var(--b)));mask-image:linear-gradient(to right,transparent var(--b),black var(--m),black calc(100% - var(--m)),transparent calc(100% - var(--b)))}
[data-glass-carousel-glass]{visibility:hidden}
[data-glass-carousel-bent]>[data-glass-carousel-glass]{visibility:visible}
[data-glass-carousel-dot]>span{width:${CAROUSEL.dot}px;transition:width ${CAROUSEL.morph},background-color 150ms ease}
[data-glass-carousel-dot][data-selected]>span{width:${CAROUSEL.bar}px}
@container (max-width:${CAROUSEL.narrow}px){[data-glass-carousel-dot]>span{width:${CAROUSEL.small.dot}px}[data-glass-carousel-dot][data-selected]>span{width:${CAROUSEL.small.bar}px}}
[data-glass-carousel-fill]{transform:scaleX(0);transform-origin:0 50%}
[dir=rtl] [data-glass-carousel-fill]{transform-origin:100% 50%}
[data-glass-carousel-dot][data-selected] [data-glass-carousel-fill]{transform:scaleX(1)}
@keyframes glass-carousel-fill{from{transform:scaleX(0)}}
[data-glass-carousel][data-playing] [data-glass-carousel-dot][data-selected] [data-glass-carousel-fill]{animation:glass-carousel-fill var(--carousel-interval,5000ms) linear both}
[data-glass-carousel][data-paused] [data-glass-carousel-fill]{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){[data-glass-carousel-fill]{animation:none!important}[data-glass-carousel-dot]>span{transition:background-color 150ms ease}}
${UPRIGHT_CSS}`;
/** The side room that puts a slide in the middle of the carousel; the controls line up with that slide's edges. */
export const ROOM = 'px-[calc((100cqw-var(--glass-carousel-slide))/2)]';
/** The same above and below, in a vertical carousel. */
export const ROOM_UPRIGHT = 'py-[calc((100cqh-var(--glass-carousel-slide))/2)]';
/** The most slides the glass at the ends draws (a uniform array's length). */
const BENT = 16;
/** The share of the glass's depth, at its inner end, over which it fades into the slides themselves. */
const MEET = 0.4;
/** Clear room around a slide's picture among the others (device px), so one never shows in its neighbour's blur. */
const GUTTER = 8;
const BEND_VERTEX = `#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;
// A point of the glass shows the page at another point: pushed towards the window's middle by an
// amount that falls off exponentially from the edge (so much at the edge itself that the picture
// turns over there), and nearer the middle line, so what is under the edge looks taller. Both are
// brought to exactly nothing at the glass's inner end (uDepth). Then: which slide is at that
// point, and its picture's colour there. In a vertical carousel (uTurn) the edges are the top and
// the bottom: the same sums with the two axes changed over, and changed back to look a slide up.
const BEND_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uOrigin,uWindow,uAtlas,uCell;
uniform float uRatio,uCanvas,uDepth,uMeet,uPush,uReach,uSwell,uSwellReach,uBow,uCols,uSplit,uTurn;
uniform int uCount;
uniform vec4 uBox[${BENT}];
uniform vec2 uLook[${BENT}];
uniform sampler2D uPictures;
out vec4 o;
float fall(float d,float l){float e=exp(-uDepth/l);return max(0.,(exp(-d/l)-e)/(1.-e));}
vec4 slide(vec2 s,vec2 gx,vec2 gy){
for(int i=0;i<${BENT};i++){
if(i>=uCount)break;
vec4 b=uBox[i];
vec2 l=(s-b.xy)/b.zw;
if(abs(l.x)<1.&&abs(l.y)<1.){
float n=uLook[i].y;
vec2 cell=vec2(mod(n,uCols),floor(n/uCols))*(uCell+${GUTTER * 2}.)+${GUTTER}.;
vec2 k=uCell/(2.*b.zw)/uAtlas;
return textureGrad(uPictures,(cell+(l*.5+.5)*uCell)/uAtlas,gx*k,gy*k)*uLook[i].x;}}
return vec4(0.);}
vec2 turn(vec2 a){return uTurn>.5?a.yx:a;}
void main(){
vec2 at=turn(uOrigin+vec2(gl_FragCoord.x,uCanvas-gl_FragCoord.y)/uRatio);
float left=at.x,right=uWindow.x-at.x,mid=uWindow.y*.5;
float yn=clamp((at.y-mid)/(mid*1.3),-1.,1.);
float push=uPush*(1.+uBow*(1.-yn*yn))*(fall(left,uReach)-fall(right,uReach));
float swell=1.+uSwell*(fall(left,uSwellReach)+fall(right,uSwellReach));
vec2 s=turn(vec2(at.x+push,mid+(at.y-mid)/swell));
vec2 gx=dFdx(s),gy=dFdy(s);
vec4 c=slide(s,gx,gy);
if(uSplit>0.){
// (Each colour from its own place: red pushed further, blue less. Only where there is a slide
// at the point itself, and as solid as it is there: a colour that finds no slide at its own
// place keeps the point's, so no patch of one colour lies on the page beside a slide.)
vec2 far=turn(vec2(push*uSplit,0.));
vec4 r=slide(s+far,gx,gy),b=slide(s-far,gx,gy);
if(c.a>0.)c=vec4(r.a>0.?r.r/r.a*c.a:c.r,c.g,b.a>0.?b.b/b.a*c.a:c.b,c.a);}
// Past where the bend ends the glass hands over to the page: the slides come in under it (a mask,
// m) and the glass goes out by as much as keeps the two together exactly as solid as a slide is.
float m=clamp((min(left,right)-uDepth)/max(uMeet-uDepth,1.),0.,1.);
c*=(1.-m)/max(1.-c.a*m,1e-4);
o=c;}`;
/** What the shader is handed at every draw, by name: each one's place in the program is looked up once. */
const BEND_UNIFORMS = ['uOrigin', 'uWindow', 'uAtlas', 'uCell', 'uRatio', 'uCanvas', 'uDepth', 'uMeet', 'uPush', 'uReach', 'uSwell', 'uSwellReach', 'uBow', 'uSplit', 'uTurn', 'uCols', 'uCount', 'uBox', 'uLook'];
/** One end's program, and the texture the slides' pictures go to, on that end's context. */
function buildBend(gl) {
    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, BEND_VERTEX],
        [gl.FRAGMENT_SHADER, BEND_FRAGMENT],
    ]) {
        const shader = gl.createShader(type);
        if (!shader)
            return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        // (It goes with the program.)
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const at = {};
    for (const name of BEND_UNIFORMS)
        at[name] = gl.getUniformLocation(program, name);
    return { program, buffer, texture, at };
}
/** Lets the browser hand back a context it took. (One function: adding it to a canvas again adds nothing.) */
const handBack = (e) => e.preventDefault();
/**
 * The glass on the window's two ends: the slides' pictures, and a canvas over each end that
 * draws them bent. `draw` is called with where the slides are, in the frame they are written.
 * `again` asks for a draw when nothing has moved: a picture inside a slide has arrived, or the
 * browser has handed back a context it took. In a `vertical` carousel the two ends are the top
 * and the bottom, and what is said of a slide's width below is said of its height.
 */
function createBend(frame, viewport, canvases, tuned, again, vertical) {
    const sheet = document.createElement('canvas');
    const pen = sheet.getContext('2d');
    if (!pen)
        return null;
    const sides = [];
    /** Gives back what an end holds. The canvases are React's: one that has left the page gives its context back too, since a page may only hold so many. One that stays (this effect only runs again: React's StrictMode, a hot update) keeps it, because a canvas whose context was given back never gets another, and the glass would be gone until the page is loaded again. */
    const free = () => {
        for (const { canvas, gl, made } of sides) {
            if (made) {
                gl.deleteProgram(made.program);
                gl.deleteBuffer(made.buffer);
                gl.deleteTexture(made.texture);
            }
            if (!canvas.isConnected)
                gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
    };
    for (const canvas of canvases) {
        const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
        if (!gl) {
            free();
            return null;
        }
        canvas.addEventListener('webglcontextlost', handBack);
        // (A context the browser has taken is waited for; a shader that does not build is no glass.)
        const made = gl.isContextLost() ? null : buildBend(gl);
        sides.push({ canvas, gl, made, version: -1 });
        if (!made && !gl.isContextLost()) {
            free();
            return null;
        }
    }
    let ratio = 1;
    let cell = { w: 0, h: 0 };
    let cols = 1;
    let version = 0;
    let stale = true;
    let depth = 0;
    let room2 = 0;
    let ready = false;
    let dead = false;
    const late = () => {
        if (dead)
            return;
        stale = true;
        again();
    };
    /** Every slide's picture, side by side on one sheet, each at the size it has in the middle. */
    const picture = (items) => {
        const first = items[0].getBoundingClientRect();
        ratio = Math.min(2, window.devicePixelRatio || 1);
        cell = { w: Math.ceil(first.width * ratio), h: Math.ceil(first.height * ratio) };
        if (!cell.w || !cell.h)
            return false;
        cols = Math.max(1, Math.min(items.length, Math.floor(4096 / (cell.w + GUTTER * 2))));
        sheet.width = cols * (cell.w + GUTTER * 2);
        sheet.height = Math.ceil(items.length / cols) * (cell.h + GUTTER * 2);
        items.forEach((item, i) => {
            const face = item.firstElementChild;
            // (As it is in the middle: whole, at full strength, and where its slide is: a face that is
            // on its way there (the glide) would be pictured beside its place, and cut off by it.
            // Put back before anything is painted.)
            const was = face ? [face.style.scale, face.style.opacity, face.style.translate] : null;
            if (face)
                [face.style.scale, face.style.opacity, face.style.translate] = ['1', '1', 'none'];
            const x = (i % cols) * (cell.w + GUTTER * 2) + GUTTER;
            const y = Math.floor(i / cols) * (cell.h + GUTTER * 2) + GUTTER;
            pen.save();
            pen.setTransform(1, 0, 0, 1, 0, 0);
            pen.beginPath();
            pen.rect(x, y, cell.w, cell.h);
            pen.clip();
            pen.setTransform(ratio, 0, 0, ratio, x, y);
            // (A picture inside a slide that has not arrived yet is left out, and the slides are
            // pictured and drawn again when it has: not only at the row's next move.)
            drawDom(pen, item, { origin: item.getBoundingClientRect(), onStale: late });
            pen.restore();
            if (face && was)
                [face.style.scale, face.style.opacity, face.style.translate] = was;
        });
        version++;
        stale = false;
        return true;
    };
    /** The window is cut for the glass, and the glass shown, only while the glass has drawn what is there now. */
    const show = (on) => {
        if (on === ready)
            return;
        ready = on;
        frame.toggleAttribute('data-glass-carousel-bent', on);
    };
    // A context the browser takes (a page may only hold so many, and a GPU can restart) takes the
    // program and the pictures with it: the ends show the slides themselves until it is handed
    // back, then everything is made and drawn again.
    const gone = () => {
        for (const side of sides)
            if (side.gl.isContextLost())
                side.made = null;
        show(false);
    };
    const back = () => {
        for (const side of sides) {
            if (side.made || side.gl.isContextLost())
                continue;
            side.made = buildBend(side.gl);
            side.version = -1;
        }
        // (The sheet of pictures may have gone with it.)
        stale = true;
        again();
    };
    for (const { canvas } of sides) {
        canvas.addEventListener('webglcontextlost', gone);
        canvas.addEventListener('webglcontextrestored', back);
    }
    const paint = (items, slides) => {
        if (dead || sides.some((side) => !side.made))
            return false;
        if (!items.length || items.length > BENT)
            return false;
        const box = viewport.getBoundingClientRect();
        const outer = frame.getBoundingClientRect();
        const slide = slides[0];
        // The window along the way the slides go and across it, and a slide's length along that way.
        const [along, across, length] = vertical ? [box.height, box.width, slide?.h] : [box.width, box.height, slide?.w];
        if (!along || !length)
            return false;
        if (stale && !picture(items))
            return false;
        // How deep the glass is: as deep as the bend asks, but never over the slide in the middle.
        const { push, reach, swell, swellReach, bow, depth: reaches, split } = tuned();
        const full = Math.max(1, reach * reaches * length);
        const room = Math.max(0, Math.floor((along - length) / 2));
        const now = Math.min(Math.round(full), room);
        if (now < 8)
            return false;
        // The bend ends before the glass does: over the rest (MEET) the glass fades into the slides
        // themselves, which are the same picture there, so no line shows where one takes over.
        const bent = Math.round(now * (1 - MEET));
        const by = bent / full;
        // A slide is at most `swell` taller at the edge: that much room above and below the window.
        // (And never less than a blur over the glass spreads.)
        const pad = Math.max(16, Math.ceil((across * swell) / 2) + 2);
        if (now !== depth || pad !== room2 || !ready) {
            depth = now;
            room2 = pad;
            frame.style.setProperty('--glass-carousel-bend', `${bent}px`);
            frame.style.setProperty('--glass-carousel-meet', `${now}px`);
            frame.style.setProperty('--glass-carousel-pad', `${pad}px`);
        }
        sides.forEach((side, n) => {
            const { canvas, gl, made } = side;
            if (!made)
                return;
            const { at } = made;
            const deep = Math.round(now * ratio);
            const wide = Math.round((across + pad * 2) * ratio);
            const [w, h] = vertical ? [wide, deep] : [deep, wide];
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
                canvas.style.width = `${w / ratio}px`;
                canvas.style.height = `${h / ratio}px`;
            }
            gl.viewport(0, 0, w, h);
            const x = n === 0 ? 0 : along - now;
            const [left, top] = vertical ? [-pad, x] : [x, -pad];
            canvas.style.left = `${box.left - outer.left + left}px`;
            canvas.style.top = `${box.top - outer.top + top}px`;
            if (side.version !== version) {
                side.version = version;
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
                gl.generateMipmap(gl.TEXTURE_2D);
            }
            gl.uniform2f(at.uOrigin, left, top);
            gl.uniform2f(at.uWindow, along, across);
            gl.uniform1f(at.uTurn, vertical ? 1 : 0);
            gl.uniform2f(at.uAtlas, sheet.width, sheet.height);
            gl.uniform2f(at.uCell, cell.w, cell.h);
            gl.uniform1f(at.uRatio, ratio);
            gl.uniform1f(at.uCanvas, h);
            gl.uniform1f(at.uDepth, bent);
            gl.uniform1f(at.uMeet, now);
            gl.uniform1f(at.uPush, push * length * by);
            gl.uniform1f(at.uReach, reach * length * by);
            gl.uniform1f(at.uSwell, swell);
            gl.uniform1f(at.uSwellReach, swellReach * length * by);
            gl.uniform1f(at.uBow, bow);
            gl.uniform1f(at.uSplit, split);
            gl.uniform1f(at.uCols, cols);
            gl.uniform1i(at.uCount, slides.length);
            gl.uniform4fv(at.uBox, slides.flatMap((b) => [b.x + b.w / 2 - box.left, b.y + b.h / 2 - box.top, (b.w * b.scale) / 2, (b.h * b.scale) / 2]));
            gl.uniform2fv(at.uLook, slides.flatMap((b, i) => [b.opacity, i]));
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        });
        return true;
    };
    return {
        /** What the slides show may have changed: picture them again at the next draw. */
        retake: () => (stale = true),
        /** Draws the ends, or shows the slides themselves there when it cannot (no room for the glass, more slides than it draws, a context the browser took). */
        draw(items, slides) {
            const drawn = paint(items, slides);
            show(drawn);
            return drawn;
        },
        remove() {
            show(false);
            // (What may still call after this, a promise or a frame, finds nothing to draw with.)
            dead = true;
            for (const { canvas } of sides) {
                canvas.removeEventListener('webglcontextlost', gone);
                canvas.removeEventListener('webglcontextrestored', back);
            }
            free();
        },
    };
}
/**
 * The body of GlassCarouselSlides' effect, upstream's lines: it reads where the slides are while
 * they move and writes each one's size and dimness from that. Returns the cleanup. `redraw` is
 * handed a function that draws again when nothing has moved (the glass's numbers changed).
 */
export function bindSlides({ viewportRef, contentRef, frameRef, startRef, endRef }, tuned, redraw, controller, bent, vertical) {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const root = viewport?.closest('[data-glass-carousel]');
    if (!viewport || !content || !root)
        return;
    let frame = 0;
    let until = 0;
    let live = true;
    let down = null;
    const glass = bent && frameRef.current && startRef.current && endRef.current ? createBend(frameRef.current, viewport, [startRef.current, endRef.current], () => tuned.current, () => touch(), vertical) : null;
    const slides = () => Array.from(content.querySelectorAll(':scope > [data-glass-carousel-item]'));
    // The glide. UI SDK springs the row to a slide in a third of a second; a slide the row is
    // sent to is shown arriving on a softer spring (CAROUSEL.glide) instead. The row itself is
    // left to UI SDK: every face is shown `shift` px from where its slide is, and that is what
    // the sizes, the dimness and the glass on the ends are read from. While UI SDK's spring to a
    // slide runs (it turns snapping off for it), how far that slide is shown from the middle
    // (`gap`) goes to nothing on our spring and the shift is what is left between that and where
    // the slide really is; at every other time the shift itself goes to nothing on the same
    // spring. A row that is held keeps its shift, so it never jumps under the finger, and a drag
    // let go keeps UI SDK's own spring. With reduced motion UI SDK does not spring, and nothing glides.
    // (All of it along the way the slides go: across the page, or down it in a vertical carousel.)
    let shift = 0;
    let shiftSpeed = 0;
    let gap = 0;
    let gapSpeed = 0;
    let gliding = false;
    let aim = -1;
    let before = [];
    let wasMode = 'rest';
    let pressed = false;
    let dragged = false;
    let last = 0;
    // (Snapping that is off while nothing moves is a carousel that never snaps, `dragFree`: nothing is sent to a slide there.)
    const free = viewport.style.scrollSnapType === 'none';
    /** A critically damped spring to nothing, `dt` seconds on. */
    const ease = (x, v, dt) => {
        const w = CAROUSEL.glide;
        const c = v + w * x;
        const fall = Math.exp(-w * dt);
        return [(x + c * dt) * fall, (v - w * c * dt) * fall];
    };
    /** Works out this frame's shift from where the slides are (`boxes`, as the page has them). */
    const glide = (boxes, middle) => {
        const now = performance.now();
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        const holding = pressed || viewport.hasAttribute('data-dragging');
        if (viewport.hasAttribute('data-dragging'))
            dragged = true;
        const mode = holding ? 'held' : !free && viewport.style.scrollSnapType === 'none' ? 'spring' : 'rest';
        const offs = boxes.map((r) => (vertical ? r.top + r.height / 2 : r.left + r.width / 2) - middle);
        const page = controller.getPage() - 1;
        const off = offs[page] ?? 0;
        if (mode === 'spring' && (wasMode !== 'spring' || page !== aim)) {
            // Sent to a slide from rest, or tapped: glide. Let go of after a drag: UI SDK's spring.
            if (wasMode !== 'spring')
                gliding = wasMode === 'rest' || !dragged;
            // The gap to the slide it is sent to, as it was shown in the frame before, at the speed it had.
            // (Another slide chosen on the way: the gap is to that one from here on.)
            gap = (before[page] ?? off) + shift;
            gapSpeed = shiftSpeed;
            aim = page;
        }
        before = offs;
        if (mode === 'held' && wasMode !== 'held')
            dragged = false;
        if (mode === 'held') {
            shiftSpeed = 0;
        }
        else if (mode === 'spring' && gliding) {
            ;
            [gap, gapSpeed] = ease(gap, gapSpeed, dt);
            shift = gap - off;
            shiftSpeed = gapSpeed;
        }
        else {
            ;
            [shift, shiftSpeed] = ease(shift, shiftSpeed, dt);
            if (Math.abs(shift) < 0.05 && Math.abs(shiftSpeed) < 1)
                shift = shiftSpeed = 0;
        }
        // (Nothing to move: the clock stops, so the first frame of the next move is not a long one.)
        if (mode === 'rest' && shift === 0)
            last = 0;
        wasMode = mode;
        return shift;
    };
    /** Whether the glide still has somewhere to go, so the slides are read on. */
    const glides = () => shift !== 0 || shiftSpeed !== 0;
    // Where every slide is, in steps from the middle of the window (0: in the middle, 1: one
    // slide on), read from the screen: a scroll, a spring, a drag past the end and a loop's
    // slides taking turns all show there. Everything is read first, then written.
    const place = () => {
        const items = slides();
        if (!items.length)
            return;
        const box = viewport.getBoundingClientRect();
        if (!(vertical ? box.height : box.width))
            return;
        const middle = vertical ? box.top + box.height / 2 : box.left + box.width / 2;
        const gaps = getComputedStyle(content);
        const between = parseFloat(vertical ? gaps.rowGap : gaps.columnGap) || 0;
        const boxes = items.map((item) => item.getBoundingClientRect());
        const by = glide(boxes, middle);
        const bent = boxes.map((r) => {
            const [from, size] = vertical ? [r.top, r.height] : [r.left, r.width];
            const far = Math.min(1, Math.abs((from + by + size / 2 - middle) / (size + between || 1)));
            return { x: vertical ? r.left : r.left + by, y: vertical ? r.top + by : r.top, w: r.width, h: r.height, scale: 1 - (1 - CAROUSEL.scale) * far, opacity: 1 - (1 - CAROUSEL.dim) * far };
        });
        const slid = by ? (vertical ? `0 ${by.toFixed(2)}px` : `${by.toFixed(2)}px 0`) : '';
        items.forEach((item, i) => {
            const face = item.firstElementChild;
            if (!face)
                return;
            face.style.scale = bent[i].scale.toFixed(4);
            face.style.opacity = bent[i].opacity.toFixed(4);
            if (face.style.translate !== slid)
                face.style.translate = slid;
        });
        // The glass on the ends draws the same slides, at the same places, in this same frame.
        glass?.draw(items, bent);
    };
    const step = () => {
        place();
        frame = performance.now() < until || glides() ? requestAnimationFrame(step) : 0;
    };
    /** The slides moved, or may be about to: read them for a while. */
    const touch = () => {
        if (!live)
            return;
        until = performance.now() + CAROUSEL.watch;
        if (!frame)
            frame = requestAnimationFrame(step);
    };
    // A tap on a neighbour brings it to the middle. (It is inert there, so the tap lands on the row.)
    const onDown = (e) => {
        down = { x: e.clientX, y: e.clientY };
        pressed = true;
        touch();
    };
    const onUp = () => {
        pressed = false;
        touch();
    };
    const onMove = (e) => {
        if (e.buttons)
            touch();
    };
    const onClick = (e) => {
        const from = down;
        down = null;
        if (!from || Math.hypot(e.clientX - from.x, e.clientY - from.y) > CAROUSEL.slop)
            return;
        const hit = slides().findIndex((item) => {
            const r = item.getBoundingClientRect();
            return vertical ? e.clientY >= r.top + shift && e.clientY <= r.bottom + shift : e.clientX >= r.left + shift && e.clientX <= r.right + shift;
        });
        if (hit >= 0 && hit + 1 !== controller.getPage())
            controller.setPage(hit + 1);
    };
    viewport.addEventListener('scroll', touch, { passive: true });
    viewport.addEventListener('pointerdown', onDown, { passive: true });
    viewport.addEventListener('pointermove', onMove, { passive: true });
    viewport.addEventListener('click', onClick);
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    // What UI SDK moves by itself (a spring to a slide, a mouse drag, the row pulled past an end,
    // with no scroll) is read at once, in the frame it is written: a frame of our own may run
    // before its, and the slides would be a frame behind the row. It notes every move on the
    // carousel (--carousel-progress) and a pull on the row (translate).
    const moved = new MutationObserver(() => {
        place();
        touch();
    });
    moved.observe(root, { attributes: true, attributeFilter: ['style'] });
    moved.observe(content, { attributes: true, attributeFilter: ['style'] });
    // Slides that come and go, and what changes inside one. (The row, not the whole carousel:
    // a dot or the play button changing is nothing a slide shows, and picturing the slides again
    // for it is the most a frame here can cost.)
    const grown = new MutationObserver(() => {
        glass?.retake();
        touch();
    });
    grown.observe(content, { childList: true, subtree: true });
    // (An observer is told once as it starts to watch, of the size the slides are first pictured at: that one is nothing new.)
    const sizeOf = () => {
        const r = viewport.getBoundingClientRect();
        return `${r.width} ${r.height}`;
    };
    let size = sizeOf();
    const sized = new ResizeObserver(() => {
        const next = sizeOf();
        if (next === size)
            return;
        size = next;
        glass?.retake();
        touch();
    });
    sized.observe(viewport);
    // What a slide shows is pictured for the glass: again when its text changes, when the theme
    // does (a class on the page) and once the fonts are in, if they were not when it was first pictured.
    const written = new MutationObserver(() => {
        glass?.retake();
        touch();
    });
    if (glass) {
        written.observe(content, { characterData: true, subtree: true });
        written.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
        if (document.fonts && document.fonts.status !== 'loaded')
            document.fonts.ready.then(() => {
                glass.retake();
                touch();
            });
    }
    place();
    touch();
    redraw.current = () => {
        place();
        touch();
    };
    return () => {
        live = false;
        redraw.current = null;
        cancelAnimationFrame(frame);
        viewport.removeEventListener('scroll', touch);
        viewport.removeEventListener('pointerdown', onDown);
        viewport.removeEventListener('pointermove', onMove);
        viewport.removeEventListener('click', onClick);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        moved.disconnect();
        grown.disconnect();
        sized.disconnect();
        written.disconnect();
        glass?.remove();
    };
}
// ── Controls ────────────────────────────────────────────────────────────────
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
export const COLUMN = 'relative z-[1] flex shrink-0 flex-col items-center justify-center gap-2 self-center [@container(max-height:340px)]:gap-1';
/** The body whose glass draws the droplet: the pill of dots, or the steps' own (Twin). */
export const bodyOf = (steps) => (steps ? '[data-glass-carousel-twin]' : '[role=tablist][data-glass-host]');
/**
 * The body of Arrives' effect, upstream's lines: the controls are not there until they are first
 * seen, then come up from below, and the play button buds off the pill. Returns the cleanup.
 */
export function bindArrival(ref, over, budding, steps, setStage) {
    const BODY = bodyOf(steps);
    const column = ref.current;
    if (!column || over.current)
        return;
    let stop;
    let timer = 0;
    let begun = false;
    const clear = () => {
        column.style.translate = column.style.opacity = column.style.transition = '';
    };
    const done = () => {
        over.current = true;
        clear();
        column.removeAttribute('data-glass-carousel-arriving');
        // The droplet for the button, on this very frame: the stand-in is the glass's droplet no
        // more, the glass is told before it draws, and the button shows. (Left to the commit that
        // follows, the two were drawn over each other for a frame.)
        const pill = column.querySelector(BODY);
        const drop = pill?.querySelector(':scope > [data-glass-drop]');
        // (The steps' glass goes whole: both buttons show in its place.)
        if (steps && pill)
            pill.style.visibility = 'hidden';
        // (Its icon goes with it: the commit that takes the stand-in away comes a frame later, and the button's own icon is there now.)
        if (drop)
            drop.style.visibility = 'hidden';
        drop?.removeAttribute('data-glass-drop');
        column.removeAttribute('data-glass-carousel-buds');
        // (The button's glass too: it last drew as it came up, and shows now.)
        for (const host of column.querySelectorAll('[data-glass-host]'))
            host.dispatchEvent(new Event('glass-measure'));
        setStage('done');
        // Each glass here pictured the page while the other was unseen or on its way. Once they
        // are both at rest, and those pictures are old enough to be taken again, they are told to:
        // twice, as the second picture is the one that no longer changes.
        window.clearTimeout(timer);
        const tell = (more) => {
            for (const host of column.querySelectorAll('[data-glass-host]'))
                host.dispatchEvent(new Event('glass-measure'));
            if (more > 0)
                timer = window.setTimeout(tell, 240, more - 1);
        };
        timer = window.setTimeout(tell, 240, 1);
    };
    const begin = () => {
        if (begun)
            return;
        begun = true;
        seen.disconnect();
        const engine = getGlassEngine();
        if (!engine || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // (Nothing buds: the button is itself from the start, and the controls fade in.)
            setStage('done');
            column.style.transition = 'opacity 300ms ease';
            column.style.opacity = '1';
            timer = window.setTimeout(done, 320);
            return;
        }
        const { rise, spring, part } = CAROUSEL.arrive;
        const bud = budding.current;
        const up = { x: 1, v: 0 };
        // The bud is GlassLayer's. These two only follow it, to know when it has come to rest:
        // the body's end going back, and the droplet coming out a moment after (BUD.wait).
        const body = { x: 0, v: 0 };
        const out = { x: 0, v: 0 };
        let parted = !bud;
        let clock = 0;
        let rested = 0;
        const write = () => {
            column.style.translate = `0 ${(up.x * rise).toFixed(2)}px`;
            column.style.opacity = Math.min(1, Math.max(0, (1 - up.x) / 0.6)).toFixed(3);
        };
        write();
        stop = engine.drive((dt) => {
            stepSpring(up, 0, spring, dt);
            write();
            if (!parted && Math.abs(up.x) < part) {
                parted = true;
                setStage('apart');
            }
            if (parted && bud) {
                clock += dt;
                stepSpring(body, 1, SPRINGS.budBody, dt);
                if (clock >= BUD.wait)
                    stepSpring(out, 1, SPRINGS.budOut, dt);
            }
            const still = (s, to) => Math.abs(s.x - to) < 0.002 && Math.abs(s.v) < 0.02;
            const all = still(up, 0) && parted && (!bud || (still(body, 1) && still(out, 1)));
            // (A moment more: the glass began its own bud a frame or two after it was told to.)
            rested = all ? rested + dt : 0;
            if (rested < 0.1)
                return true;
            done();
            return false;
        });
        // (After the motion, so the glass is measured where this frame has put it.)
        followGlass(column);
    };
    // (Seen: most of the controls themselves are on the screen. Of a carousel taller than a small screen, a share might never be.)
    const seen = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && begin(), { threshold: 0.6 });
    seen.observe(column);
    return () => {
        seen.disconnect();
        stop?.();
        window.clearTimeout(timer);
        clear();
    };
}
/**
 * The body of Arrives' layout effect, upstream's lines: the stand-in is put exactly where the
 * button is, and the glass that draws it is told.
 */
export function placeDroplet(ref, steps) {
    const BODY = bodyOf(steps);
    const column = ref.current;
    const pill = column?.querySelector(BODY);
    const drop = pill?.querySelector(':scope > [data-glass-drop]');
    const marked = column?.querySelectorAll('[data-glass-carousel-step]');
    // (The steps' glass stands over the second of them, and its droplet is the first.)
    if (steps && column && pill && marked?.length === 2) {
        const [from, at] = [column.getBoundingClientRect(), marked[1].getBoundingClientRect()];
        pill.style.left = `${at.left - from.left - column.clientLeft}px`;
        pill.style.top = `${at.top - from.top - column.clientTop}px`;
        pill.style.width = `${at.width}px`;
        pill.style.height = `${at.height}px`;
    }
    const button = steps ? marked?.[0] : pill?.previousElementSibling;
    if (pill && drop && button) {
        const [from, at] = [pill.getBoundingClientRect(), button.getBoundingClientRect()];
        drop.style.left = `${at.left - from.left - pill.clientLeft}px`;
        drop.style.top = `${at.top - from.top - pill.clientTop}px`;
        drop.style.width = `${at.width}px`;
        drop.style.height = `${at.height}px`;
    }
    pill?.dispatchEvent(new Event('glass-measure'));
}
// The pill's look before its glass draws (the first paint, and for good without WebGL2): GlassButton's own.
export const PILL = 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900';
/** A control: the kit's GlassButton, `lg`, as a 48 px disc (32 px in a carousel under 420 px wide, where the row would not fit). */
export const DISC = 'size-12! px-0! @max-[420px]:size-8! @max-[420px]:[&_svg]:size-3.5 [-webkit-tap-highlight-color:transparent]';
/** The same beside a vertical carousel, where it is height the column may be short of: 32 px in a carousel under 420 px tall. */
export const DISC_UPRIGHT = 'size-12! px-0! [@container(max-height:420px)]:size-8! [@container(max-height:420px)]:[&_svg]:size-3.5 [-webkit-tap-highlight-color:transparent]';
// In a column, glass casts its shadow on the glass under it: the one above is drawn over the one
// below (left as written, the lower button's glass lay over the upper one's shadow and cut it off).
export const OVER = 'z-[1]';
/**
 * How an icon comes with its droplet, as GlassSearch's do: `--glass-drop-out` is how far out the
 * droplet is, written by the glass on the droplet's element (CAROUSEL.arrive.icon).
 */
export const rides = () => {
    const { from, to, scale, blur } = CAROUSEL.arrive.icon;
    const focus = `clamp(0, (var(--glass-drop-out, 1) - ${from}) / ${to - from}, 1)`;
    return `opacity:${focus};scale:calc(${scale} + ${1 - scale} * ${focus});filter:blur(calc((1 - ${focus}) * ${blur}px))`;
};
// Play and pause are Hugeicons' PlayIcon and PauseIcon (the free set, MIT), drawn here as that set
// draws them, an outline 1.5 wide on a 24 box, so that the kit needs no icon package.
export const PLAY = ['M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z'];
export const PAUSE = [
    'M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7Z',
    'M14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z',
];
