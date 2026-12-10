/** `Omit` for props that carry an index signature: it keeps every other prop's own type (`Omit` would turn them all into `unknown`). */
export type Without<T, K extends PropertyKey> = {
    [P in keyof T as P extends K ? never : P]: T[P];
};
