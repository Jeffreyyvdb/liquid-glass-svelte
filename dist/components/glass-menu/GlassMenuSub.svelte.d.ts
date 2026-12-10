import { MenuSub } from '@ui-sdk/svelte/menu';
import type { ComponentProps } from 'svelte';
export type GlassMenuSubProps = ComponentProps<typeof MenuSub>;
declare const GlassMenuSub: import("svelte").Component<{
    open?: boolean;
    defaultOpen?: boolean;
    delay?: number;
    loop?: boolean;
    controller?: import("@ui-sdk/core/menu").MenuController<any>;
    debug?: boolean;
    onOpenChange?: (open: boolean, details: {
        reason: "trigger-press";
        event?: MouseEvent | KeyboardEvent | TouchEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "trigger-hover";
        event?: PointerEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "item-press";
        event?: MouseEvent | KeyboardEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "outside-press";
        event?: MouseEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "escape-key";
        event?: KeyboardEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "close-press";
        event?: MouseEvent | SubmitEvent | KeyboardEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "focus-out";
        event?: FocusEvent | KeyboardEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "window-blur";
        event?: FocusEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "submenu-switch";
        event?: KeyboardEvent | PointerEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "parent-close";
        event?: undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "trigger-release";
        event?: PointerEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "back";
        event?: Event | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "shortcut";
        event?: KeyboardEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "swipe";
        event?: TouchEvent | PointerEvent | undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "anchor-hidden";
        event?: undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    } | {
        reason: "imperative";
        event?: undefined;
        source: import("@ui-sdk/core").ChangeSource;
        cancel: () => void;
        readonly canceled: boolean;
    }) => void;
    onOpenChangeComplete?: (open: boolean) => void;
    children?: import("svelte").Snippet;
}, {}, "open">;
type GlassMenuSub = ReturnType<typeof GlassMenuSub>;
export default GlassMenuSub;
