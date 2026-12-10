import type { Snippet } from 'svelte';
export type GlassTabOption<T extends string> = {
    value: T;
    label?: string | number | Snippet | null;
    icon?: Snippet;
    'aria-label'?: string;
};
export type GlassTabsProps<T extends string> = {
    options: readonly GlassTabOption<T>[];
    /** The selected value, `null` for none. Bind it, or read the change in `onValueChange`. */
    value?: T | null;
    onValueChange?: (value: T) => void;
    'aria-label': string;
    /** Side by side (default) or stacked. */
    orientation?: 'horizontal' | 'vertical';
    /** Submits the selected value under this name with the form around it. */
    name?: string;
    size?: 'sm' | 'md' | 'lg';
    /** Classes of the selected (resting) pill; its background colour is the lens colour. */
    highlightClass?: string;
    class?: string;
};
declare function $$render<T extends string>(): {
    props: GlassTabsProps<T>;
    exports: {};
    bindings: "value";
    slots: {};
    events: {};
};
declare class __sveltets_Render<T extends string> {
    props(): ReturnType<typeof $$render<T>>['props'];
    events(): ReturnType<typeof $$render<T>>['events'];
    slots(): ReturnType<typeof $$render<T>>['slots'];
    bindings(): "value";
    exports(): {};
}
interface $$IsomorphicComponent {
    new <T extends string>(options: import('svelte').ComponentConstructorOptions<ReturnType<__sveltets_Render<T>['props']>>): import('svelte').SvelteComponent<ReturnType<__sveltets_Render<T>['props']>, ReturnType<__sveltets_Render<T>['events']>, ReturnType<__sveltets_Render<T>['slots']>> & {
        $$bindings?: ReturnType<__sveltets_Render<T>['bindings']>;
    } & ReturnType<__sveltets_Render<T>['exports']>;
    <T extends string>(internal: unknown, props: ReturnType<__sveltets_Render<T>['props']> & {}): ReturnType<__sveltets_Render<T>['exports']>;
    z_$$bindings?: ReturnType<__sveltets_Render<any>['bindings']>;
}
declare const GlassTabs: $$IsomorphicComponent;
type GlassTabs<T extends string> = InstanceType<typeof GlassTabs<T>>;
export default GlassTabs;
