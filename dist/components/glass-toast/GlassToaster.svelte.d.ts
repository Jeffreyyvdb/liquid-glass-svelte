import type { GlassOptics } from '../../core/glass-layer.svelte';
import type { ToastContent, ToastData, ToastItem, ToastRegionProps } from '@ui-sdk/svelte/toast';
import type { Snippet } from 'svelte';
export type GlassToasterProps = {
    /** Renders each toast, with `GlassToast` and its parts. Left out, every toast is a `GlassToast` with its icon, title, description, cancel button and action. */
    children?: Snippet<[ToastData<ToastContent>, ToastItem<ToastContent>]>;
    /** The page leans in towards a toast as it arrives, and ripples as it lets go (default `true`). `false` leaves the page still. */
    gather?: boolean;
    /** How far the stack keeps from the edges of the screen, in px (default 16). */
    offset?: number;
    /** A name for the list, shown at the start of its header while the stack is open (Notifications, an app's name). Left out, the header is its two buttons alone. */
    title?: ToastContent;
    /** The words on the header's buttons, in the page's language (default `{ less: 'Show less', clear: 'Clear' }`). */
    labels?: {
        less?: string;
        clear?: string;
    };
    /** The toasts' glass: how much tint covers the page (0–1, default 0.6: white on a light page, black on a dark one). */
    tint?: number;
    /** The toasts' glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
    blur?: number;
    /** Fine-tuning of the toasts' glass, merged over their own. */
    optics?: GlassOptics;
    /** Classes for the region: `w-[min(22.5rem,calc(100vw-2rem))]` by default. */
    class?: string;
} & Pick<ToastRegionProps, 'toaster' | 'side' | 'align' | 'maxVisible' | 'expanded' | 'shortcut' | 'pendingAnnouncement' | 'container' | 'aria-label'>;
declare const GlassToaster: import("svelte").Component<GlassToasterProps, {}, "">;
type GlassToaster = ReturnType<typeof GlassToaster>;
export default GlassToaster;
