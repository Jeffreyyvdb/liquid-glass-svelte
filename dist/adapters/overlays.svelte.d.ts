/**
 * Liquid Glass on overlays you already have: a dialog's or an alert's content is a pane of
 * GlassDialog's glass (`glassPane`), a bottom sheet one that follows its slide and drag
 * (`glassSheet`), and a toast list's toasts are glass toasts (`glassToastList`, Sonner's by
 * default). Each is an attachment on your own element, so a dialog library's open and close
 * animations stay on the element it waits on before it unmounts.
 *
 * The glass draws a little past the pane's edge, so a pane is never a scroll box itself: give it a
 * body that scrolls inside it. Everything that opens over the page, and the dim behind it, is left
 * out of the glass's picture of the page (`data-glass-skip`, `glassSkip`), as GlassDialog and
 * GlassToaster leave theirs.
 */
import type { Attachment } from 'svelte/attachments';
import { type GlassLayerProps } from '../core/glass-layer.svelte';
/**
 * GlassDialog's pane: a GlassCard in the glass of every surface that opens over the page. Dark
 * glass keeps the card's faint black outline on its very edge (17%).
 */
export declare const GLASS_PANE: GlassLayerProps;
/**
 * A toast travels over a page that stays still (in as it arrives, back as a newer one comes, apart
 * as the stack opens, aside under a swipe), so its picture of the page has the room around it that
 * GlassToast gives its own.
 */
export declare const GLASS_TOAST: GlassLayerProps;
/** Leaves an element (a dim, a popup) out of every glass's picture of the page. */
export declare function glassSkip(): Attachment<HTMLElement>;
/**
 * On a dialog's or an alert's content: the pane's glass. Command-Period cancels, as it does an
 * alert on Apple platforms: it is sent to the pane as Escape.
 */
export declare function glassPane(options?: GlassLayerProps): Attachment<HTMLElement>;
/**
 * On a bottom sheet's content. On a phone a sheet travels: it slides up, follows a finger that
 * drags it down, springs back or slides away. CSS moves it, which tells its glass nothing, so while
 * it moves the glass follows it (`followGlass`, which does nothing without WebGL2). `compact` says
 * whether it is a sheet now; as a centred dialog it only grows and fades about its middle, as a
 * pane does.
 */
export declare function glassSheet(compact: () => boolean, options?: GlassLayerProps): Attachment<HTMLElement>;
/** Sonner's toasts that show: it keeps the rest of its queue mounted, unseen, and they need no glass. */
export declare const SONNER_TOAST = "[data-sonner-toast]:not([data-visible=false])";
/**
 * On a toast list (Sonner's `<ol>`: `<Toaster {@attach glassToastList()}>`, which Sonner spreads
 * onto it): every toast that shows, a child matching `toast`, is glass for as long as it does. A
 * toast list moves its toasts with CSS (the stack's transitions, a swipe), so while anything in
 * the list moves, the glass follows its host. The list is left out of the page's picture.
 * `visibility` names the attribute that changes when a toast is shown or hidden.
 */
export declare function glassToastList({ toast, visibility, options, }?: {
    toast?: string;
    visibility?: string;
    options?: GlassLayerProps;
}): Attachment<HTMLElement>;
