// Port of upstream's `controls/shared.ts` (see PORTING.md).
// Mirrors a prop into local state so a component stays interactive on the
// canvas without a handler, yet still follows the prop when it changes.
// (Upstream returns `[state, update]`. Here: `current` to read it, `set` to change it. Call it in a component's script.)
export function useSyncedState(value, onChange) {
    let state = $state.raw(value());
    $effect.pre(() => {
        state = value();
    });
    return {
        get current() {
            return state;
        },
        set(next) {
            state = next;
            onChange?.(next);
        },
    };
}
export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]';
// Tracks an element's border-box size (0 × 0 until mounted).
// (Upstream returns `[ref, size]`. Here: `ref` is an attachment for the element, `size` its size.)
export function useElementSize() {
    let size = $state.raw({ width: 0, height: 0 });
    const ref = (el) => {
        const update = () => (size = { width: el.offsetWidth, height: el.offsetHeight });
        update();
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
    };
    return {
        ref,
        get size() {
            return size;
        },
    };
}
