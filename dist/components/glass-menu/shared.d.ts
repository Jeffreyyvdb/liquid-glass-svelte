/** One row of the menu: an action, a checkbox, a radio or the trigger of a submenu. */
export declare const ROW = "relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-current/10 [&_svg]:size-4 [&_svg]:shrink-0";
/** The surface's own words: the menu's, and a submenu's. */
export declare const SURFACE = "min-w-44 rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900";
/** The attributes of the menu's two small icons (upstream spells them in React's camel case). */
export declare const icon: {
    readonly 'aria-hidden': true;
    readonly viewBox: "0 0 24 24";
    readonly fill: "none";
    readonly stroke: "currentColor";
    readonly 'stroke-width': 2;
    readonly 'stroke-linecap': "round";
    readonly 'stroke-linejoin': "round";
};
