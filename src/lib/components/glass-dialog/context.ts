import { getContext, setContext } from 'svelte'

const DIALOG = Symbol('liquid-glass-dialog')

/** How the dialog was made: an alert dialog (upstream's `Parts`) and how it shares the page (upstream's `Modal`: beside it, with `modal={false}`, nothing is dimmed). */
export type GlassDialogContext = { readonly alert: boolean; readonly modal: boolean | 'trap-focus' }

/** A getter: the props above may change. */
export const setGlassDialogContext = (context: () => GlassDialogContext) =>
  setContext(DIALOG, {
    get alert() {
      return context().alert
    },
    get modal() {
      return context().modal
    },
  } satisfies GlassDialogContext)
export const getGlassDialogContext = (): GlassDialogContext => getContext<GlassDialogContext | undefined>(DIALOG) ?? { alert: false, modal: true }
