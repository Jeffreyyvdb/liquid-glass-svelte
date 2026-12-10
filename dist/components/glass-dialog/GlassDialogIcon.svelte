<!--
	An icon over the title, at its leading edge, as a Mac shows the app's icon in an alert: your
	app's mark, or a symbol of what the alert is about. A caution sign is for the rare alert that
	may lose something unexpectedly; used everywhere it stops meaning anything.
-->
<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	export type GlassDialogIconProps = { class?: string } & HTMLAttributes<HTMLDivElement>;
</script>

<script lang="ts">
	const { class: className = '', children, ...rest }: GlassDialogIconProps = $props();
</script>

<div aria-hidden="true" class="-mb-1 flex size-12 shrink-0 items-center justify-center rounded-full bg-current/8 [&_svg]:size-6 [&_svg]:shrink-0 {className}" {...rest}>{@render children?.()}</div>
