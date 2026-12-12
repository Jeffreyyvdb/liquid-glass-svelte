import type { Attachment } from 'svelte/attachments';
import { type GlassPopup } from '../core/glass-popup.svelte';
export type GlassMenuAdapterOptions = {
    /** What arrives in the queue besides `menuitem`s, which GlassPopup queues by their role. Defaults to shadcn-svelte's. */
    queued?: string[];
    /**
     * A trigger with no surface of its own (a ghost or link button: a ⋯ in a row, an icon in a
     * toolbar) stays as it is at rest, and shows its glass only while its menu is out. Defaults to
     * shadcn-svelte's ghost and link buttons.
     */
    bare?: string;
    /** Whether the menu is glass at all (your theme switch, say). WebGL2 is asked for as well. */
    enabled?: () => boolean;
};
export type GlassMenuAdapter = {
    readonly popup: GlassPopup;
    readonly on: boolean;
    readonly queued: string;
    readonly bare: string;
};
/** Whether a WebGL2 context starts here (a blocklisted GPU has the API and no context). */
export declare function supportsWebGL2(): boolean;
/** In the menu's root: one glass popup shared by its trigger and its content. */
export declare function provideGlassMenu({ queued, bare, enabled }?: GlassMenuAdapterOptions): GlassMenuAdapter;
export declare function useGlassMenu(): GlassMenuAdapter | null;
/** On the trigger, whatever element it renders: the popup's canvas goes in as its first child. */
export declare function glassMenuAnchor(menu: GlassMenuAdapter | null): Attachment<HTMLElement>;
/**
 * On the glass content element (marked `data-glass-menu`): the close hold, the other items in the
 * queue, and its trigger marked as out (`data-glass-out`) for as long as the content is mounted.
 */
export declare function glassMenuContent(menu: GlassMenuAdapter): Attachment<HTMLElement>;
/** On a submenu's content, or a menu opened at a point with no trigger to swell from: a pane like the menu's, still under the pointer. */
export declare function glassSubMenu(menu: GlassMenuAdapter | null): Attachment<HTMLElement>;
