import { getContext, setContext } from 'svelte';
const DIALOG = Symbol('liquid-glass-dialog');
/** A getter: the props above may change. */
export const setGlassDialogContext = (context) => setContext(DIALOG, {
    get alert() {
        return context().alert;
    },
    get modal() {
        return context().modal;
    },
});
export const getGlassDialogContext = () => getContext(DIALOG) ?? { alert: false, modal: true };
