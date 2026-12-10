<!--
	Checkbox: a checkbox under a cap of clear glass. The box and its mark are always seen through
	the lens. Port of upstream's `controls/Checkbox.tsx`; the cap is `createGlassCap`
	(`glass-cap.svelte.ts`).

	  <Checkbox label="Remember this device" bind:checked={remember} />
	  <Checkbox label="Circle" shape="circle" checked={false} />

	The behaviour (role, keyboard, the hidden input a form reads) is UI SDK's checkbox. `checked`
	can be bound (`bind:checked`), or followed through `onChange`, or left alone: without either the
	checkbox keeps its own state, starting from `checked`. Unlike the others it starts checked.
-->
<script lang="ts" module>
	import type { Theme } from './shared.svelte';

	export type CheckboxProps = {
		checked?: boolean;
		onChange?: (checked: boolean) => void;
		label?: string;
		description?: string;
		theme?: Theme;
		/** Colour of the box while checked: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
		color?: string;
		shape?: 'rounded' | 'circle';
		size?: 'sm' | 'md' | 'lg';
		disabled?: boolean;
		/** Submits with the form around it under this name while checked. */
		name?: string;
		/** Names the control when it has no visible `label`. */
		'aria-label'?: string;
		'aria-labelledby'?: string;
		/** Lens swell while pressed. */
		swell?: number;
	};
</script>

<script lang="ts">
	import { Checkbox as CheckboxControl } from '@ui-sdk/svelte/checkbox';

	import { BOX, createGlassCap } from './glass-cap.svelte';
	import { focusRing, useSyncedState } from './shared.svelte';

	const boxSizes = { sm: 18, md: 22, lg: 28 };

	let {
		checked = $bindable(true),
		onChange,
		label = 'Remember this device',
		description,
		theme,
		color,
		shape = 'rounded',
		size = 'md',
		disabled = false,
		name,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledby,
		swell = 1.18
	}: CheckboxProps = $props();

	const id = $props.id();
	const on = useSyncedState(
		() => checked,
		(next) => {
			checked = next;
			onChange?.(next);
		}
	);
	const box = $derived(boxSizes[size]);
	let pressed = false;
	const cap = createGlassCap(() => ({
		box,
		radius: shape === 'circle' ? BOX / 2 : 30,
		on: on.current,
		pressed: () => pressed,
		swell,
		color,
		drawMark(ctx, progress, cx, cy, b) {
			if (progress <= 0.02) return;
			// The check stroke draws itself in as the fill arrives.
			const pts = [
				[-0.27, 0.02],
				[-0.08, 0.2],
				[0.29, -0.2]
			].map(([px, py]) => [cx + px * b, cy + py * b]);
			const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
			const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
			ctx.save();
			ctx.strokeStyle = '#ffffff';
			ctx.lineWidth = b * 0.13;
			ctx.lineCap = 'round';
			ctx.lineJoin = 'round';
			ctx.setLineDash([l1 + l2, l1 + l2]);
			ctx.lineDashOffset = (l1 + l2) * (1 - progress);
			ctx.beginPath();
			ctx.moveTo(pts[0][0], pts[0][1]);
			ctx.lineTo(pts[1][0], pts[1][1]);
			ctx.lineTo(pts[2][0], pts[2][1]);
			ctx.stroke();
			ctx.restore();
		}
	}));
</script>

<div data-theme={theme} class="inline-flex items-start gap-3">
	<CheckboxControl
		{id}
		aria-label={ariaLabel}
		aria-labelledby={ariaLabelledby}
		checked={on.current}
		onCheckedChange={(next) => on.set(next === true)}
		{disabled}
		{name}
		onpointerdown={() => (pressed = true)}
		onpointerup={() => (pressed = false)}
		onpointerleave={() => (pressed = false)}
		onpointercancel={() => (pressed = false)}
		class="relative shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 {focusRing}"
		style="width: {box}px; height: {box}px; border-radius: {shape === 'circle' ? box / 2 : box * 0.3}px"
	>
		<canvas {@attach cap.canvas} aria-hidden="true" class="pointer-events-none absolute" style={cap.style}></canvas>
	</CheckboxControl>
	{#if label}
		<label for={id} class="relative flex cursor-pointer flex-col justify-center select-none" style="min-height: {box}px">
			<span class="text-[13px] leading-5 font-medium text-neutral-900 dark:text-white">{label}</span>
			{#if description}<span class="text-[12px] text-neutral-500">{description}</span>{/if}
		</label>
	{/if}
</div>
