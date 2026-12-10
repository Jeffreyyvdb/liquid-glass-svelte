import { type GlassTempo } from '../vendor/engine';
import { type GlassOptics } from './glass-layer.svelte';
/**
 * The same glass as a GlassCard's props, for a card that belongs to a surface and lies beside it
 * (a menu's submenu): `<GlassCard {...SURFACE_CARD} />`.
 */
export declare const SURFACE_CARD: {
    tint: number;
    blur: number;
    optics: GlassOptics;
};
/** The shared physics and shape of one popup: the anchor's canvas and the surface's both draw it. */
declare function createMorph(matchWidth: boolean, opening: GlassPopupOpening, from: GlassPopupFrom): {
    setTrigger: (canvas: HTMLCanvasElement | null) => () => void;
    setPanel: (canvas: HTMLCanvasElement | null, hold: HTMLElement | null, cardShadow: HTMLElement | null) => () => void;
    setTempo: (next: GlassTempo | undefined) => void;
};
export type GlassPopup = ReturnType<typeof createMorph>;
/**
 * How the surface comes out. `stretch`: it swells out of the control and holds on by a neck that
 * thins and snaps. `morph`: the control itself becomes the surface, which then lies over it (give
 * the content a negative `sideOffset`, the control's height). `grow`: the control's glass grows
 * into the surface wherever it lies (below, above or beside the control) and shrinks back.
 */
export type GlassPopupOpening = 'stretch' | 'morph' | 'grow';
/**
 * With `opening: 'morph'`, which way the surface comes into place. `top`: the control is thrown
 * down and the surface comes down from above. `bottom`: the other way up.
 */
export type GlassPopupFrom = 'top' | 'bottom';
/**
 * Classes that centre a popup over its control, whatever the control's height: UI SDK keeps that
 * height on the content (`--anchor-height`), so it is pulled back by half of it and then by half
 * of its own height. Always with a transform: UI SDK places the box as if it had none, while a
 * margin it would take for its own error and undo the moment the control moves (a hover's swell).
 */
export declare const OVER_CENTER = "[position-try-fallbacks:none]! data-[side=bottom]:-translate-y-1/2 data-[side=top]:translate-y-1/2 data-[side=bottom]:[transform:translateY(calc(var(--anchor-height)*-0.5))] data-[side=top]:[transform:translateY(calc(var(--anchor-height)*0.5))]";
/**
 * The popup a control inside may anchor: GlassDropdownMenu provides it, and a GlassButtonGroup
 * under it becomes the anchor, so the menu swells out of the whole group.
 */
/**
 * And classes that lay a popup edge on edge with its control, growing away from it: pulled back
 * by the control's whole height, from whichever side it landed on.
 */
export declare const OVER_EDGE = "data-[side=bottom]:[transform:translateY(calc(var(--anchor-height)*-1))] data-[side=top]:[transform:translateY(var(--anchor-height))]";
/** The popup's CSS, for GlassPopupAnchor.svelte (which injects it) and GlassStyles.svelte (server rendering). */
export declare const GLASS_POPUP_CSS: string;
/** The style upstream gives the popup's canvases. */
export declare const GLASS_POPUP_CANVAS_STYLE = "position:absolute;z-index:-1;max-width:none;pointer-events:none;width:0;height:0";
/** The popup a control inside may anchor, read when it is needed: the popup is made anew when its `opening` changes. */
export type GlassPopupContext = {
    readonly popup: GlassPopup;
};
/** Provides the popup to the components below (upstream's `GlassPopupContext.Provider`). */
export declare const setGlassPopupContext: (popup: () => GlassPopup) => GlassPopupContext;
/** The popup a component above provides, or `null` (upstream's `useContext(GlassPopupContext)`). */
export declare const getGlassPopupContext: () => GlassPopupContext | null;
/** Provides no popup to the components below (upstream's `<GlassPopupContext.Provider value={null}>`): a group or a menu of your own inside a popup is not its anchor. Call it in a component's script. */
export declare const clearGlassPopupContext: () => GlassPopupContext | undefined;
export type GlassPopupOptions = {
    matchWidth?: boolean;
    opening?: GlassPopupOpening;
    from?: GlassPopupFrom;
    tempo?: GlassTempo;
};
/**
 * One gooey popup (upstream's `useGlassPopup`): hand `current` to its GlassPopupAnchor and
 * GlassPopupSurface. `matchWidth` keeps the surface as wide as the anchor; `opening` picks the
 * motion (see GlassPopupOpening) and `from` the way a morphing surface comes in (see
 * GlassPopupFrom). Options are a function, so a prop that changes is followed: a new `tempo` takes
 * effect at once, and any other makes the popup anew. Call it in a component's script.
 */
export declare function createGlassPopup(options?: () => GlassPopupOptions): {
    readonly current: GlassPopup;
};
export {};
