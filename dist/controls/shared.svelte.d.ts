import type { Attachment } from 'svelte/attachments';
/** Per-component theme override; omit it to follow the page (data-theme="dark" or class="dark"). */
export type Theme = 'light' | 'dark';
export declare function useSyncedState<T>(value: () => T, onChange?: (value: T) => void): {
    readonly current: T;
    set(next: T): void;
};
export declare const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]";
export declare function useElementSize<T extends HTMLElement>(): {
    ref: Attachment<T>;
    readonly size: {
        width: number;
        height: number;
    };
};
