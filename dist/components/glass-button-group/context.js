import { getContext, setContext } from 'svelte';
const GROUP = Symbol('liquid-glass-button-group');
const BAR = Symbol('liquid-glass-button-group-bar');
const DEFAULT = { size: 'md', vertical: false };
/** The group an item lies in (upstream's GroupContext). A function: the group's props may change. */
export const setGroupContext = (group) => setContext(GROUP, group);
export const getGroupContext = () => getContext(GROUP) ?? (() => DEFAULT);
/** Whether a toolbar is around: the outermost group is the toolbar, the groups in it are its groups (upstream's `Bar`). */
export const setBarContext = () => setContext(BAR, true);
export const getBarContext = () => getContext(BAR) ?? false;
