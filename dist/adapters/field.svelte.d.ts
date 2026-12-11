/**
 * Liquid Glass on a text field you already have: an input group, a search field, or a wrapper
 * round a bare input or textarea. It is a clear glass body, drawn as GlassInput and GlassSearch draw
 * theirs (one material side by side), and keeps what a field needs: the caret and anything beside
 * it on top, and a focus ring and an invalid state that show over any backdrop.
 *
 * Glass costs a canvas and a few observers per host, and a settings page has dozens of fields, so a
 * field holds glass only while it is within `near` of the viewport, and its own look elsewhere,
 * which is what it shows before its first glass frame anyway.
 *
 * The glass drops the host's border and box-shadow once it has drawn (`[data-glass-ready]`), and
 * with them a focus ring drawn as a box-shadow. So the ring is drawn on a pseudo-element, from
 * `--glass-field-ring` (else `--ring`) and, while a child is `aria-invalid`, `--glass-field-invalid`
 * (else `--destructive`).
 */
import type { Attachment } from 'svelte/attachments';
import { type GlassLayerProps } from '../core/glass-layer.svelte';
/** A field is a surface a press lights where it lands, never pulled or swollen: it holds the caret. */
export declare const GLASS_FIELD: GlassLayerProps;
export declare const GLASS_FIELD_CSS = "\n[data-glass-field][data-glass-ready]>:is(input,textarea){background:transparent!important;border-color:transparent!important;box-shadow:none!important}\n[data-glass-field][data-glass-ready]::after{content:'';position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;transition:box-shadow .15s}\n[data-glass-field][data-glass-ready]:has(:is(input,textarea):focus-visible)::after{box-shadow:0 0 0 1.5px var(--glass-field-ring,var(--ring,#3b82f6)),0 0 0 4px color-mix(in oklab,var(--glass-field-ring,var(--ring,#3b82f6)) 40%,transparent)}\n[data-glass-field][data-glass-ready]:has([aria-invalid=true])::after{box-shadow:0 0 0 1.5px var(--glass-field-invalid,var(--destructive,#ef4444)),0 0 0 4px color-mix(in oklab,var(--glass-field-invalid,var(--destructive,#ef4444)) 35%,transparent)}\n[data-glass-field][data-glass-ready][data-glass-tone=dark]{color:#fff}\n[data-glass-field][data-glass-ready][data-glass-tone=light]{color:#171717}\n[data-glass-field][data-glass-ready] :is(input,textarea)::placeholder{color:color-mix(in srgb,currentColor 60%,transparent)}\n[data-glass-field][data-glass-ready] :is(svg,[data-slot=input-group-addon],[data-slot=input-group-text]){color:color-mix(in srgb,currentColor 65%,transparent)}\n@media (prefers-reduced-motion:reduce){[data-glass-field][data-glass-ready]::after{transition:none}}\n";
/** On the element that is the field's body: glass while it is within `near` of the viewport. */
export declare function glassField({ near, options }?: {
    near?: string;
    options?: GlassLayerProps;
}): Attachment<HTMLElement>;
