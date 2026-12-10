/** How the dialog was made: an alert dialog (upstream's `Parts`) and how it shares the page (upstream's `Modal`: beside it, with `modal={false}`, nothing is dimmed). */
export type GlassDialogContext = {
    readonly alert: boolean;
    readonly modal: boolean | 'trap-focus';
};
/** A getter: the props above may change. */
export declare const setGlassDialogContext: (context: () => GlassDialogContext) => {
    readonly alert: boolean;
    readonly modal: boolean | "trap-focus";
};
export declare const getGlassDialogContext: () => GlassDialogContext;
