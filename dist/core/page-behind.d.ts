type Watcher = {
    /** The boxes the glass reads the page in, in viewport px: none while it is out of sight. */
    boxes: () => DOMRectReadOnly[];
    /** The glass's own elements (a popup has two): what is in them is never in the glass's picture. */
    hosts: () => Element[];
    changed: () => void;
};
/** Tells `watcher` when the page behind its glass has changed. Returns what stops it. Browser only. */
export declare function watchBehind(watcher: Watcher): () => void;
export {};
