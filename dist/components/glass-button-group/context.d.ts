export type GlassButtonGroupSize = 'sm' | 'md' | 'lg';
export type GlassButtonGroupOrientation = 'horizontal' | 'vertical';
type Group = {
    size: GlassButtonGroupSize;
    vertical: boolean;
};
/** The group an item lies in (upstream's GroupContext). A function: the group's props may change. */
export declare const setGroupContext: (group: () => Group) => () => Group;
export declare const getGroupContext: () => (() => Group);
/** Whether a toolbar is around: the outermost group is the toolbar, the groups in it are its groups (upstream's `Bar`). */
export declare const setBarContext: () => boolean;
export declare const getBarContext: () => boolean;
export {};
