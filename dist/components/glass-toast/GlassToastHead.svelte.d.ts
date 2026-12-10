import type { ToastContent } from '@ui-sdk/svelte/toast';
type Props = {
    shown: boolean;
    side: 'top' | 'bottom';
    lift?: string;
    title?: ToastContent;
    less?: string;
    clear: string;
    moved: (host: HTMLElement | null) => void;
    onLess: () => void;
    onClear: () => void;
};
declare const GlassToastHead: import("svelte").Component<Props, {}, "">;
type GlassToastHead = ReturnType<typeof GlassToastHead>;
export default GlassToastHead;
