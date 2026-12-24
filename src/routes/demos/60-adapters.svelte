<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { glass, glassField, glassPane, glassSegments, glassSlider, glassSwitch, glassToastList, glassTrack, keepFocusRing } from '#lib';
	import AdapterMenu from '../demo-parts/AdapterMenu.svelte';

	let checked = $state(false);
	let volume = $state(40);
	let view = $state('Week');
	const views = ['Day', 'Week', 'Month'];
	let open = $state(false);
	let toasts = $state<number[]>([1]);
	let picked = $state('nothing yet');
	let behind = $state<'red' | 'blue'>('red');
	let position = $state(0.2);
	let ticks = $state(0);
	let covering = $state(false);
	/** Where the covered button is: the dialog's own button comes to lie half over it. */
	let covered = $state({ x: 0, y: 0 });
	const cover = () => {
		const box = document.querySelector('[data-probe=adapter-covered]')!.getBoundingClientRect();
		covered = { x: box.x, y: box.y };
		covering = true;
	};

	const keys = (event: KeyboardEvent) => {
		const step = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 5 : event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -5 : 0;
		if (!step) return;
		event.preventDefault();
		volume = Math.min(100, Math.max(0, volume + step));
	};
</script>

<section data-probe="adapters" class="flex flex-col gap-8 pb-32" {@attach () => keepFocusRing()}>
	<h2 class="text-lg font-semibold">Adapters: glass on your own controls</h2>
	<p class="max-w-2xl text-sm text-neutral-700">
		Plain elements and bits-ui components, each given its glass by an attachment. Their markup, keys and ARIA stay theirs; without WebGL2 they keep their own look.
	</p>

	<div class="grid gap-x-12 gap-y-10 md:grid-cols-2">
		<div class="flex items-center gap-4">
			<button
				data-probe="adapter-switch"
				type="button"
				role="switch"
				aria-checked={checked}
				aria-label="Wi-Fi"
				onclick={() => (checked = !checked)}
				class="relative h-[31px] w-[51px] rounded-full bg-neutral-300 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 aria-checked:bg-green-500"
				{@attach glassSwitch(() => ({ checked, disabled: false }))}
			>
				<span class="absolute top-0.5 left-0.5 size-[27px] rounded-full bg-white shadow transition-transform {checked ? 'translate-x-5' : ''}"></span>
			</button>
			<span class="text-sm">Wi-Fi is <span data-probe="adapter-switch-state">{checked ? 'on' : 'off'}</span></span>
		</div>

		<div class="flex flex-col gap-2">
			<div
				data-probe="adapter-slider"
				role="slider"
				tabindex="0"
				aria-label="Volume"
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={volume}
				onkeydown={keys}
				class="relative h-7 w-64 rounded-full text-neutral-900"
				{@attach glassSlider(() => volume / 100)}
			>
				<span class="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-neutral-300"></span>
				<span class="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full bg-neutral-900" style:width="{volume}%"></span>
			</div>
			<span class="text-sm">Volume <span data-probe="adapter-slider-value">{volume}</span></span>
		</div>

		<div data-probe="adapter-track" role="progressbar" aria-label="Upload" aria-valuenow={60} class="relative h-2 w-64 overflow-hidden rounded-full bg-neutral-300" {@attach glassTrack(() => 0.6)}>
			<span class="absolute inset-y-0 left-0 w-3/5 bg-blue-500"></span>
		</div>

		<div data-probe="adapter-segments" role="radiogroup" aria-label="View" class="relative flex w-72 rounded-full bg-black/5 p-1" {@attach glassSegments(() => ({ value: view }))}>
			{#each views as option (option)}
				<button type="button" role="radio" aria-checked={view === option} data-value={option} onclick={() => (view = option)} class="relative flex-1 rounded-full px-3 py-1.5 text-sm">
					{#if view === option}<span data-glass-highlight class="absolute inset-0 rounded-full bg-white shadow-sm"></span>{/if}
					<span class="relative">{option}</span>
				</button>
			{/each}
		</div>

		<div class="w-fit rounded-3xl bg-neutral-900 p-4">
			<div data-probe="adapter-segments-dark" role="radiogroup" aria-label="View, dark" class="relative flex w-72 rounded-full bg-white/10 p-1 text-white" {@attach glassSegments(() => ({ value: view }))}>
				{#each views as option (option)}
					<button type="button" role="radio" aria-checked={view === option} onclick={() => (view = option)} class="relative flex-1 rounded-full px-3 py-1.5 text-sm">
						{#if view === option}<span data-glass-highlight class="absolute inset-0 rounded-full bg-white/15"></span>{/if}
						<span class="relative">{option}</span>
					</button>
				{/each}
			</div>
		</div>

		<label data-probe="adapter-field" class="relative flex h-11 w-72 items-center rounded-full border border-neutral-300 bg-white px-4" {@attach glassField()}>
			<input class="w-full bg-transparent text-sm outline-none" placeholder="Search songs" aria-label="Search songs" />
		</label>

		<div class="flex items-center gap-4">
			<AdapterMenu onpick={(item) => (picked = item)} />
			<span class="text-sm">Picked <span data-probe="adapter-menu-picked">{picked}</span></span>
		</div>

		<Dialog.Root bind:open>
			<Dialog.Trigger data-probe="adapter-dialog-trigger" class="w-fit rounded-full bg-neutral-900 px-4 py-2 text-sm text-white">Open a dialog</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Overlay class="fixed inset-0 z-40 bg-black/20" data-glass-skip="" />
				<Dialog.Content data-probe="adapter-dialog" class="fixed top-1/2 left-1/2 z-50 w-80 -translate-1/2 rounded-3xl bg-white p-6 shadow-xl" {@attach glassPane()}>
					<Dialog.Title class="font-semibold">Delete this playlist?</Dialog.Title>
					<Dialog.Description class="mt-1 text-sm">Command-Period cancels, as Escape does.</Dialog.Description>
					<Dialog.Close class="mt-4 rounded-full bg-neutral-900 px-4 py-2 text-sm text-white">Cancel</Dialog.Close>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>

		<div class="flex items-center gap-4">
			<button data-probe="adapter-cover" type="button" class="w-fit rounded-full bg-neutral-900 px-4 py-2 text-sm text-white" onclick={cover}>Cover the button</button>
			<button data-probe="adapter-covered" type="button" class="size-12 rounded-full bg-white" aria-label="Covered" {@attach glass({ material: 'clear', pull: false })}></button>
			<Dialog.Root bind:open={covering}>
				<Dialog.Portal>
					<Dialog.Overlay class="fixed inset-0 z-40 bg-black/20" data-glass-skip="" />
					<Dialog.Content class="fixed z-50 w-64 rounded-3xl bg-white p-6 shadow-xl" style="left: {covered.x - 100}px; top: {covered.y - 70}px">
						<Dialog.Title class="font-semibold">Save the changes?</Dialog.Title>
						<Dialog.Close data-probe="adapter-covering" class="mt-5 h-10 w-32 rounded-full bg-green-700 text-sm text-white">
							{#snippet child({ props })}
								<button {...props} {@attach glass({ material: 'tinted', pull: false })}>Save changes</button>
							{/snippet}
						</Dialog.Close>
					</Dialog.Content>
				</Dialog.Portal>
			</Dialog.Root>
		</div>

		<div class="flex flex-col gap-2">
			<button type="button" class="w-fit rounded-full bg-neutral-900 px-4 py-2 text-sm text-white" onclick={() => (toasts = [...toasts, toasts.length + 1])}>Add a toast</button>
			<ol data-probe="adapter-toasts" class="flex flex-col gap-2" {@attach glassToastList()}>
				{#each toasts as n (n)}
					<li data-sonner-toast="" data-visible="true" class="relative w-72 rounded-2xl bg-white p-3 text-sm shadow">Toast {n}</li>
				{/each}
			</ol>
		</div>

		<div class="flex flex-col gap-2">
			<button data-probe="adapter-behind-go" type="button" class="w-fit rounded-full bg-neutral-900 px-4 py-2 text-sm text-white" onclick={() => (behind = behind === 'red' ? 'blue' : 'red')}>Go to the other page</button>
			<button data-probe="adapter-behind-tick" type="button" class="w-fit rounded-full bg-neutral-200 px-4 py-2 text-sm" onclick={() => ticks++}>Tick</button>
			<div class="relative h-40 w-72 overflow-hidden rounded-2xl">
				{#if behind === 'red'}<div class="h-full bg-red-500"></div>{:else}<div class="h-full bg-blue-500"></div>{/if}
				<span data-probe="adapter-behind-ticks" class="absolute top-2 left-4 text-xs text-white">{ticks}</span>
				<div data-probe="adapter-behind" class="absolute inset-x-4 bottom-4 h-12 rounded-full" {@attach glass({ material: 'clear', tint: 0.1, swell: false, pull: false })}></div>
			</div>
		</div>

		<div class="flex flex-col gap-4">
			<input data-probe="adapter-playback-input" type="range" min="0" max="1" step="0.001" bind:value={position} aria-label="Position" />
			<div data-probe="adapter-playback" class="relative h-4 w-72 text-neutral-900" {@attach glassSlider(() => position, { playback: true })}></div>
			<div data-probe="adapter-keep-shadow" data-glass-keep-shadow class="h-12 w-72 rounded-2xl bg-white shadow-md" {@attach glass({ material: 'clear', swell: false, pull: false, optics: { shadow: 0 } })}></div>
		</div>
	</div>
</section>
