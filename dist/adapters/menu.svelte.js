/**
 * A bits-ui DropdownMenu (shadcn-svelte's, say) drawn as GlassPopup glass: the list swells out of
 * its trigger on a neck, the items come in one after another, and closing plays it backwards. Your
 * menu's Root calls `provideGlassMenu`, and its Trigger, Content and SubContent take the attachments
 * here; the menu's markup stays yours.
 *
 * GlassPopup reads UI SDK's state off the popup content, and bits-ui writes a different dialect,
 * so this adapter translates:
 * - give the Content `data-open` / `data-closed` from bits-ui's `data-state` (bits-ui already
 *   writes `data-starting-style`, `data-ending-style` and `data-side`);
 * - bits-ui keeps closing content mounted only for animations on the content element itself
 *   (`getAnimations()` without `subtree`), so the content runs a hold of its own while it closes and
 *   finishes it the moment the popup releases its `data-glass-hold` span. If the engine is lost
 *   later, the content fades itself out instead;
 * - checkbox and radio items, labels and separators are marked `data-glass-item`, so they arrive in
 *   the queue with the menu items.
 *
 * Without WebGL2 (`supportsWebGL2`) the menu is not glass at all: it keeps its own look.
 */
import { getContext, setContext } from 'svelte';
import { ensureGlassStyles, glass, injectGlassCss } from '../core/glass-layer.svelte';
import { createGlassPopup, GLASS_POPUP_CSS } from '../core/glass-popup.svelte';
import { GLASS_PANE } from './overlays.svelte';
import { glassPopupAnchor } from '../core/glass-popup-anchor';
const ADAPTER_CSS = `
[data-glass-menu]:not([data-glass-off])[data-ending-style]{animation:glass-menu-hold 60s linear forwards}
[data-glass-menu][data-glass-off][data-ending-style]{animation:glass-menu-fade .16s ease forwards}
@keyframes glass-menu-hold{from,to{opacity:1}}
@keyframes glass-menu-fade{to{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-menu]:not([data-glass-off])[data-ending-style]{animation:none}}
@layer components{:where([data-glass-bare]){position:relative;isolation:isolate}}
[data-glass-bare]>canvas:first-child{transition:opacity .2s}
[data-glass-bare]:not([data-glass-out])>canvas:first-child{opacity:0}
[data-glass-bare][data-glass-out]{background:transparent!important}
`;
const QUEUED = ['[role=menuitemcheckbox]', '[role=menuitemradio]', '[role=separator]', '[data-slot=dropdown-menu-label]', '[data-slot=dropdown-menu-group-heading]'];
const BARE = '[data-variant=ghost],[data-variant=link]';
let webgl2;
/** Whether a WebGL2 context starts here (a blocklisted GPU has the API and no context). */
export function supportsWebGL2() {
    if (webgl2 !== undefined)
        return webgl2;
    if (typeof document === 'undefined')
        return false;
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return (webgl2 = !!gl);
}
const KEY = Symbol('liquid-glass-menu');
/** In the menu's root: one glass popup shared by its trigger and its content. */
export function provideGlassMenu({ queued = QUEUED, bare = BARE, enabled = () => true } = {}) {
    const popup = createGlassPopup();
    const selector = queued.map((s) => `${s}:not([data-glass-item])`).join(',');
    return setContext(KEY, {
        get popup() {
            return popup.current;
        },
        get on() {
            return enabled() && supportsWebGL2();
        },
        queued: selector,
        bare,
    });
}
export function useGlassMenu() {
    return getContext(KEY) ?? null;
}
function styles() {
    ensureGlassStyles();
    injectGlassCss('liquid-glass-popup', GLASS_POPUP_CSS);
    injectGlassCss('liquid-glass-menu', ADAPTER_CSS);
}
/** Each popup's trigger, for its content to mark while it is out. */
const anchors = new WeakMap();
/** On the trigger, whatever element it renders: the popup's canvas goes in as its first child. */
export function glassMenuAnchor(menu) {
    return (el) => {
        if (!menu?.on)
            return;
        const popup = menu.popup;
        styles();
        // (`data-glass-host` drops the host's own fill, hover included, once the glass has drawn.)
        const mark = el.matches(menu.bare) ? 'data-glass-bare' : 'data-glass-host';
        const marked = el.hasAttribute(mark);
        if (!marked)
            el.setAttribute(mark, '');
        anchors.set(popup, el);
        const detach = glassPopupAnchor(popup)(el);
        return () => {
            detach?.();
            anchors.delete(popup);
            if (!marked)
                el.removeAttribute(mark);
        };
    };
}
/**
 * On the glass content element (marked `data-glass-menu`): the close hold, the other items in the
 * queue, and its trigger marked as out (`data-glass-out`) for as long as the content is mounted.
 */
export function glassMenuContent(menu) {
    return (el) => {
        styles();
        el.setAttribute('data-glass-menu', '');
        const anchor = anchors.get(menu.popup);
        anchor?.setAttribute('data-glass-out', '');
        const finishOwn = (event) => {
            if (!(event.target instanceof Element) || !event.target.matches('[data-glass-hold]'))
                return;
            for (const animation of el.getAnimations())
                animation.finish();
        };
        const mark = () => {
            for (const item of el.querySelectorAll(menu.queued))
                item.setAttribute('data-glass-item', '');
        };
        mark();
        const watch = new MutationObserver(mark);
        watch.observe(el, { childList: true, subtree: true });
        el.addEventListener('animationend', finishOwn);
        el.addEventListener('animationcancel', finishOwn);
        return () => {
            anchor?.removeAttribute('data-glass-out');
            watch.disconnect();
            el.removeEventListener('animationend', finishOwn);
            el.removeEventListener('animationcancel', finishOwn);
            el.removeAttribute('data-glass-menu');
        };
    };
}
/** On a submenu's content, or a menu opened at a point with no trigger to swell from: a pane like the menu's, still under the pointer. */
export function glassSubMenu(menu) {
    return (el) => (menu?.on ? glass(GLASS_PANE)(el) : undefined);
}
