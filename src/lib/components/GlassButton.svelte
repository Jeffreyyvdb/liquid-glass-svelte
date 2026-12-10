<!--
	GlassButton — a button made of liquid glass. It swells under the pointer and grows when pressed.
	A pointer that holds it and drags away pulls it after itself, stretched like gel (`pull={false}`
	keeps it in its place).

	  <GlassButton label="Get started">{#snippet icon()}<ArrowRight />{/snippet}</GlassButton>   // clear glass
	  <GlassButton material="tinted" class="bg-blue-500 text-white">Save</GlassButton>
	  <GlassButton label="Read the docs">                                                         // any element
	    {#snippet render({ props, state, children })}<a {...props} href="/docs">{@render children?.(state)}</a>{/snippet}
	  </GlassButton>

	Clear glass bends the page behind it. Tinted glass takes its colour from the button's own CSS
	background, so you colour it with a normal class. With `render` (upstream's `asChild`) the glass
	goes on your own element (a link) instead of a <button>: spread `props` on it and render
	`children` inside it. Classes go on GlassButton, not on that element.

	A label or an icon that changes (Save → Saved) comes in out of a blur, letter by letter for
	plain text: that is GlassSwap. Text can only be read letter by letter as a string, so a label
	that changes goes in `label`; what is between the tags is rendered as it is.

	The button itself is UI SDK's: return a Promise from `onclick` and it stays pending (no second
	press, announced to screen readers) until it settles. Port of upstream's `glass-button.tsx`.
-->
<script lang="ts" module>
	import { Button } from '@ui-sdk/svelte/button';
	import type { ComponentProps, Snippet } from 'svelte';
	import type { GlassTempo } from '../vendor/engine';
	import type { GlassMaterial } from '../core/glass-layer.svelte';

	export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl';

	export type GlassButtonProps = {
		/** The label as plain text: when it changes, the new one comes in letter by letter. */
		label?: string;
		/** Glass look. Default `clear`. */
		material?: GlassMaterial;
		size?: GlassButtonSize;
		/** An icon. Hand in another snippet and the new icon rises in out of a blur. */
		icon?: Snippet;
		iconPosition?: 'start' | 'end';
		/** Clear glass: how much tint covers the backdrop (0–1). */
		tint?: number;
		/** Hold and drag: the button follows the pointer a little way, stretches along the pull and swings back when let go. Default `true`. */
		pull?: boolean;
		/** `quick`: a label or an icon that changes comes in over 250 ms instead of about 400 (Emil Kowalski's timings). Default: the page's tempo (`setGlassTempo`), else `default`. */
		tempo?: GlassTempo;
		class?: string;
	} & ComponentProps<typeof Button>;

	const sizes: Record<GlassButtonSize, string> = {
		sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
		md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
		lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
		xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5'
	};

	// The look before the glass draws (first paint, and the permanent look without WebGL2).
	const fallback: Record<GlassMaterial, string> = {
		// Text follows the glass's own tone once it draws, so it reads on any backdrop.
		clear:
			'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
		tinted: ''
	};
</script>

<script lang="ts">
	import GlassSwap from '../core/GlassSwap.svelte';
	import { glass } from '../core/glass-layer.svelte';

	const {
		children: content,
		label,
		material = 'clear',
		size = 'md',
		icon,
		iconPosition = 'end',
		tint,
		pull = true,
		tempo,
		class: className = '',
		type = 'button',
		...rest
	}: GlassButtonProps = $props();

	// A pill unless you bring your own corners: any `rounded-*` class replaces `rounded-full`
	// (the stylesheet's order, not the class order, would otherwise decide which one wins).
	const corners = $derived(/(^|\s)!?rounded-/.test(className) ? '' : 'rounded-full');
	const classes = $derived(
		`inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0 ${sizes[size]} ${fallback[material]}`
	);
</script>

<!-- The glass layer is the host's first child: the attachment puts its canvas there, on the button or on the element `render` renders. -->
<Button
	data-glass-host=""
	data-glass-tempo={tempo}
	{type}
	class="{classes} {className}"
	{...rest}
	{@attach glass(() => ({ material, tint, pull }))}
>
	{#snippet children(state)}
		<!-- A label or an icon that changes comes in out of a blur, as in every glass button (GlassSwap). -->
		{#if icon && iconPosition === 'start'}<GlassSwap children={icon} />{/if}
		{#if label !== undefined}<GlassSwap text={label} />{/if}
		{@render content?.(state)}
		{#if icon && iconPosition === 'end'}<GlassSwap children={icon} />{/if}
	{/snippet}
</Button>
