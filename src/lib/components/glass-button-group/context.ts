import { getContext, setContext } from 'svelte'

export type GlassButtonGroupSize = 'sm' | 'md' | 'lg'
export type GlassButtonGroupOrientation = 'horizontal' | 'vertical'

type Group = { size: GlassButtonGroupSize; vertical: boolean }

const GROUP = Symbol('liquid-glass-button-group')
const BAR = Symbol('liquid-glass-button-group-bar')
const DEFAULT: Group = { size: 'md', vertical: false }

/** The group an item lies in (upstream's GroupContext). A function: the group's props may change. */
export const setGroupContext = (group: () => Group) => setContext(GROUP, group)
export const getGroupContext = (): (() => Group) => getContext<(() => Group) | undefined>(GROUP) ?? (() => DEFAULT)

/** Whether a toolbar is around: the outermost group is the toolbar, the groups in it are its groups (upstream's `Bar`). */
export const setBarContext = () => setContext(BAR, true)
export const getBarContext = (): boolean => getContext<boolean | undefined>(BAR) ?? false
