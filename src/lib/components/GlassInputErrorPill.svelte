<!-- Upstream's ErrorPill: one pill of GlassInputError, with its way in and its way out (INPUT_ERROR). -->
<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { INPUT_ERROR, now, reduced, springCurve } from './GlassInput.svelte';

	const { content, leaving, class: className, onGone }: { content: Snippet; leaving: boolean; class: string; onGone: () => void } = $props();

	let el = $state<HTMLSpanElement>();
	let arrival: Animation | null = null;

	// In: from below, a little small and blurred, on the spring (INPUT_ERROR).
	const arrive: Attachment<HTMLElement> = (node) =>
		untrack(() => {
			const { from, spring } = INPUT_ERROR;
			const curve = springCurve(spring);
			arrival = reduced()
				? node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' })
				: now(
						node.animate(
							[
								{ opacity: 0, transform: `translateY(${from.y}px) scale(${from.scale})`, filter: `blur(${from.blur}px)` },
								{ opacity: 1, transform: 'translateY(0px) scale(1)', filter: 'blur(0px)' }
							],
							{ duration: curve.ms, easing: curve.easing }
						)
					);
		});

	// Out: up, larger and into a blur, from wherever it is (also halfway in).
	$effect(() => {
		const node = el;
		if (!leaving || !node) return;
		return untrack(() => {
			const { leave } = INPUT_ERROR;
			const coming = arrival;
			if (coming && coming.playState !== 'finished') coming.commitStyles();
			coming?.cancel();
			const out = reduced()
				? node.animate([{ opacity: 0 }], { duration: 150, easing: 'ease-out', fill: 'forwards' })
				: now(node.animate([{ opacity: 0, transform: `translateY(${leave.y}px) scale(${leave.scale})`, filter: `blur(${leave.blur}px)` }], { duration: leave.ms, easing: leave.ease, fill: 'forwards' }));
			out.onfinish = () => onGone();
			return () => out.cancel();
		});
	});
</script>

<span
	bind:this={el}
	{@attach arrive}
	class="[grid-area:1/1] rounded-full bg-[#CE2C3C1F] px-3.5 py-1.5 text-sm leading-5 tracking-[0.02em] whitespace-nowrap text-[#A12D39] backdrop-blur-[3px] dark:bg-[#FF5C6C29] dark:text-[#FFA3AC] {className}"
>
	{@render content()}
</span>
