export type GlassDropdownMenuOver = 'center' | 'edge' | undefined;
/** Where this menu lies over its control, if it does (upstream's OverContext). A function: the prop may change. */
export declare const setOverContext: (over: () => GlassDropdownMenuOver) => () => GlassDropdownMenuOver;
export declare const getOverContext: () => (() => GlassDropdownMenuOver);
