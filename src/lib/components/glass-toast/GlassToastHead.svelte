<!--
	The header of an open list, as a notification centre has it: the list's name, a button that
	folds the list back into a pile, and one that clears it. The clear button is a cross until the
	pointer or focus is on it; then it opens into its word, and the other folds into an arrow.
	Both are GlassButtons, small and solid (tint 1), so they read over whatever the list covers:
	buttons, so they take the light of a press. The row they stand in frosts the page behind it,
	with no edge where the frost begins (HAZE), and is nothing else: the name reads on it, in the
	tone of the toasts' glass. It stands over the list on both sides of the screen: at the top of the
	region, or lifted from its bottom by the list under it (`lift`).
	(The row and its frost fade layer by layer: a backdrop blur inside an element that fades sees
	nothing of the page until the fade is over.)
-->
<script lang="ts">
	import type { ToastContent } from '@ui-sdk/svelte/toast';
	import { untrack } from 'svelte';
	import { GLASS_REVEAL } from '../../core/glass-layer.svelte';
	import GlassButton from '../GlassButton.svelte';
	import GlassToastFace from './GlassToastFace.svelte';
	import { getGlassContext, setReachingContext } from './context';
	import { BLUR, HAZE, hazeLayers } from './glass-toast.svelte';

	type Props = {
		shown: boolean;
		side: 'top' | 'bottom';
		lift?: string;
		title?: ToastContent;
		less?: string;
		clear: string;
		moved: (host: HTMLElement | null) => void;
		onLess: () => void;
		onClear: () => void;
	};
	const { shown, side, lift, title, less, clear, moved, onLess, onClear }: Props = $props();

	let row = $state<HTMLDivElement>();
	const glass = getGlassContext();
	const blur = $derived(glass?.().blur ?? BLUR);
	// How far the frost reaches past the row's sides, and how much of that would be past the edges of the screen (`cut`): it is cut there.
	const reach = Math.max(0, HAZE.x);
	let cut = $state.raw({ left: 0, right: 0 });
	$effect(() => {
		const el = row;
		if (!el) return;
		return untrack(() => {
			const measure = () => {
				const box = el.getBoundingClientRect();
				const left = Math.max(0, Math.ceil(reach - box.left));
				const right = Math.max(0, Math.ceil(reach - (document.documentElement.clientWidth - box.right)));
				cut = cut.left === left && cut.right === right ? cut : { left, right };
			};
			measure();
			window.addEventListener('resize', measure);
			return () => window.removeEventListener('resize', measure);
		});
	});
	const haze = $derived(hazeLayers(blur, cut));
	let clearing = $state(false);
	setReachingContext(() => clearing);
	// The buttons change width by CSS, and the row is moved by it: their glass follows as the toasts' does.
	$effect(() => {
		const el = row;
		if (!el) return;
		return untrack(() => {
			const follow = () => el.querySelectorAll<HTMLElement>('[data-glass-host]').forEach(moved);
			follow();
			el.addEventListener('transitionrun', follow);
			return () => el.removeEventListener('transitionrun', follow);
		});
	});
	$effect(() => {
		if (!shown) clearing = false;
	});
	const icon = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': true, class: 'pointer-events-none size-3' } as const;
	const pill = `gap-0! transition-[padding] ${GLASS_REVEAL}`;
	const fade = $derived(`transition-opacity duration-300 ease-out ${shown ? 'opacity-100' : 'opacity-0'}`);
</script>

<div
	bind:this={row}
	inert={!shown}
	class="absolute inset-x-0 h-11 transition-[translate] duration-300 ease-out motion-reduce:transition-none {side === 'top' ? 'top-0' : 'bottom-0'} {shown ? '' : `pointer-events-none ${lift ? '' : 'translate-y-2'}`}"
	style={lift ? `translate:0 calc(${lift} + ${shown ? 0 : 8}px)` : undefined}
>
	<span aria-hidden="true" class="pointer-events-none absolute" style="top:{-HAZE.top}px;bottom:{-HAZE.bottom}px;left:{cut.left - reach}px;right:{cut.right - reach}px">
		{#each haze as layer}
			<span
				class="absolute inset-0 {fade}"
				style="backdrop-filter:{layer.blur};-webkit-backdrop-filter:{layer.blur};mask-image:{layer.mask};-webkit-mask-image:{layer.mask};mask-composite:intersect;-webkit-mask-composite:source-in"
			></span>
		{/each}
	</span>
	<!-- The name in the tone of the toasts' glass (the page's own colour before it draws, and without WebGL2). -->
	<div class="relative flex h-full items-center gap-2 pr-1.5 pl-4 group-has-[[data-glass-toast][data-glass-tone=dark]]/toaster:text-white group-has-[[data-glass-toast][data-glass-tone=light]]/toaster:text-neutral-900 {fade}">
		<span class="min-w-0 flex-1 truncate text-[15px] font-semibold">{#if typeof title === 'function'}{@render title()}{:else}{title}{/if}</span>
		{#if less !== undefined}
			<GlassButton size="sm" tint={1} pull={false} aria-label={less} onclick={onLess} class="{pill} {clearing ? 'px-2.5!' : 'px-3.5!'}">
				<GlassToastFace word={less} at="rest">
					<svg {...icon}>
						<!-- Towards the pile: the list folds up at the top of the screen, down at the bottom. -->
						<path d={side === 'top' ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
					</svg>
				</GlassToastFace>
			</GlassButton>
		{/if}
		<GlassButton
			size="sm"
			tint={1}
			pull={false}
			aria-label={clear}
			onclick={onClear}
			onpointerenter={() => (clearing = true)}
			onpointerleave={() => (clearing = false)}
			onfocus={(event: FocusEvent) => (event.target as Element).matches(':focus-visible') && (clearing = true)}
			onblur={() => (clearing = false)}
			class="{pill} {clearing ? 'px-3.5!' : 'px-2.5!'}"
		>
			<GlassToastFace word={clear} at="reach">
				<svg {...icon}>
					<path d="M6 6l12 12M18 6L6 18" />
				</svg>
			</GlassToastFace>
		</GlassButton>
	</div>
</div>
