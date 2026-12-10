import type { Attachment } from 'svelte/attachments';
/**
 * Gives each child of a popup's list its place in the queue (`--glass-i`), which the popup's CSS
 * reads to bring the items in one after another. Upstream clones each React child to write it. A
 * snippet's children cannot be counted, so here the list's own elements are, and again whenever
 * they change. A child that sets `--glass-i` itself keeps its own, as upstream's does.
 */
export declare const glassQueue: Attachment<HTMLElement>;
