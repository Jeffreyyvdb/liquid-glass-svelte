/**
 * Gives each child of a popup's list its place in the queue (`--glass-i`), which the popup's CSS
 * reads to bring the items in one after another. Upstream clones each React child to write it. A
 * snippet's children cannot be counted, so here the list's own elements are, and again whenever
 * they change. A child that sets `--glass-i` itself keeps its own, as upstream's does.
 */
export const glassQueue = (list) => {
    const written = new WeakMap();
    const number = () => {
        for (const [i, child] of [...list.children].entries()) {
            if (!(child instanceof HTMLElement))
                continue;
            const place = String(i);
            const now = child.style.getPropertyValue('--glass-i');
            if (now && now !== written.get(child))
                continue;
            written.set(child, place);
            if (now !== place)
                child.style.setProperty('--glass-i', place);
        }
    };
    number();
    // (A child's `style` attribute written again by its component drops the place: it is put back.)
    const watch = new MutationObserver(number);
    watch.observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    return () => watch.disconnect();
};
