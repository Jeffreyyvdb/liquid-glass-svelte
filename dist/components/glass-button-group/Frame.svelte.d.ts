import { type ToolbarOrientation } from '@ui-sdk/svelte/toolbar';
import type { Snippet } from 'svelte';
type FrameProps = {
    children?: Snippet;
    orientation?: ToolbarOrientation;
    disabled?: boolean;
    loop?: boolean;
    class?: string;
    [attribute: string]: unknown;
};
declare const Frame: import("svelte").Component<FrameProps, {}, "">;
type Frame = ReturnType<typeof Frame>;
export default Frame;
