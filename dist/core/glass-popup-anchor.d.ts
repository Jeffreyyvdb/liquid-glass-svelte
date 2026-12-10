import type { Attachment } from 'svelte/attachments';
import { type GlassPopup } from './glass-popup.svelte';
/**
 * GlassPopupAnchor for an element you render yourself: `{@attach glassPopupAnchor(popup)}` puts the
 * anchor's canvas in as the element's first child, as the component does, and takes it out again
 * when the element goes. The element is then the control the popup grows out of.
 */
export declare function glassPopupAnchor(popup: GlassPopup): Attachment<HTMLElement>;
