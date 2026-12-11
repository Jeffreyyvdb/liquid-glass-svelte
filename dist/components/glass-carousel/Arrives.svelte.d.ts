import { type Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
type $$ComponentProps = {
    vertical?: boolean;
    steps?: boolean;
    children?: Snippet;
} & HTMLAttributes<HTMLDivElement>;
declare const Arrives: import("svelte").Component<$$ComponentProps, {}, "">;
type Arrives = ReturnType<typeof Arrives>;
export default Arrives;
