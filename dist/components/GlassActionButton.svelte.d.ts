import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { GlassMaterial } from '../core/glass-layer.svelte';
import type { GlassActionSweep } from './glass-action-button';
export type GlassActionButtonProps = {
    /** The idle label as plain text, and the button's accessible name. A snippet between the tags is the same, rendered as it is. */
    label?: string;
    /** Runs on press. Return a promise to stay pending until it settles. */
    onAction: () => unknown;
    /** Called when `onAction` throws or rejects; the button returns to idle. */
    onActionError?: (error: unknown) => void;
    /** Label while `onAction` runs. Default: the idle label. */
    pendingLabel?: string | Snippet;
    /** Label after `onAction` succeeds. Default: the idle label. */
    successLabel?: string | Snippet;
    /** Replaces the idle label after a failure, until the next press: say what went wrong and that a press tries again. Default: the idle label. */
    errorLabel?: string | Snippet;
    /** Milliseconds after a success before the droplet splits off again. 0 (default) stays merged. */
    resetAfter?: number;
    /** Change it to return to idle: the droplet splits off again, and a running action's result is dropped. */
    resetKey?: unknown;
    /** The droplet's idle icon. Default: an arrow. */
    icon?: Snippet;
    /**
     * Turn the page on a success: the page leans in towards the button while the action runs (a
     * second and a half at the least, `SWEEP.gather`), then a band of colour crosses the screen and
     * the success lands behind it, with whatever `change` did to the page. `true` is the band alone.
     * Where no sweep can play (reduced motion, no WebGL, no view transitions) the button behaves as
     * it does without it, and `change` is still called. One per app, not one per button.
     */
    sweep?: boolean | GlassActionSweep;
    material?: GlassMaterial;
    size?: 'sm' | 'md' | 'lg';
    /** Clear glass: how much tint covers the backdrop (0–1). */
    tint?: number;
    children?: Snippet;
    class?: string;
} & Omit<HTMLButtonAttributes, 'children' | 'class' | 'onclick'>;
declare const GlassActionButton: import("svelte").Component<GlassActionButtonProps, {}, "">;
type GlassActionButton = ReturnType<typeof GlassActionButton>;
export default GlassActionButton;
