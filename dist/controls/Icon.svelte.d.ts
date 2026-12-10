export declare const iconNames: readonly ["sun", "moon", "plus", "minus", "check", "close", "search", "arrow-right", "chevron-down", "settings", "bell", "volume", "sparkle"];
export type IconName = (typeof iconNames)[number];
export declare const iconShapes: Record<IconName, {
    paths: string[];
    circles?: [number, number, number][];
}>;
export type IconProps = {
    name?: IconName;
    size?: number;
    strokeWidth?: number;
    class?: string;
};
declare const Icon: import("svelte").Component<IconProps, {}, "">;
type Icon = ReturnType<typeof Icon>;
export default Icon;
