<script lang="ts">
	import { page } from '$app/state';
	import type { Component } from 'svelte';
	import {
		GlassButton,
		GlassDropdownMenu,
		GlassDropdownMenuContent,
		GlassDropdownMenuItem,
		GlassDropdownMenuSeparator,
		GlassDropdownMenuTrigger,
		glass,
		glassLens,
		type GlassButtonSize,
		type GlassMaterial
	} from '#lib';

	const materials: GlassMaterial[] = ['clear', 'tinted'];
	const sizes: GlassButtonSize[] = ['sm', 'md', 'lg', 'xl'];
	const overs = [undefined, 'center', 'edge'] as const;
	const views = ['Day', 'Week', 'Month'];

	let saved = $state(false);
	let attached = $state(true);
	let tint = $state(0.6);
	let view = $state('Week');
	let chosen = $state('nothing yet');

	// Each component group's demo is its own file, so ports can land side by side. `?only=<group>`
	// shows one group alone (`core` for the sections above), which is how the probe visits them:
	// glass drawn in software slows down with every surface on the page.
	const sections = Object.entries(import.meta.glob<{ default: Component }>('./demos/*.svelte', { eager: true }))
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([path, mod]) => ({ name: path.replace(/^.*\/(\d+-)?|\.svelte$/g, ''), Section: mod.default }));
	const only = $derived(page.url.searchParams.get('only'));
</script>

{#snippet arrow()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M5 12h14M13 6l6 6-6 6" />
	</svg>
{/snippet}
{#snippet check()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M5 13l4 4L19 7" />
	</svg>
{/snippet}

<svelte:head><title>Liquid Glass for Svelte</title></svelte:head>

<main class="relative min-h-screen overflow-hidden bg-neutral-100 text-neutral-900">
	<!-- The backdrop: a gradient, an image and plain discs of colour, so the glass has something to bend. -->
	<div class="absolute inset-0 bg-[linear-gradient(120deg,#ffe29f_0%,#ffa99f_35%,#a18cd1_70%,#84fab0_100%)]"></div>
	<img src="/backdrop.svg" alt="" class="absolute inset-x-0 top-24 mx-auto h-[720px] w-[min(1100px,92vw)] rounded-[40px] object-cover" />
	<div class="absolute top-[900px] left-[8%] size-72 rounded-full bg-fuchsia-500"></div>
	<div class="absolute top-[980px] right-[10%] size-96 rounded-full bg-sky-500"></div>
	<div class="absolute top-[1250px] left-[35%] size-80 rounded-full bg-amber-400"></div>

	<div class="relative mx-auto flex max-w-5xl flex-col gap-14 px-6 py-12">
		<header>
			<h1 class="text-3xl font-semibold tracking-tight">Liquid Glass for Svelte</h1>
			<p class="mt-1 text-sm text-neutral-700">Every surface below is drawn by one WebGL2 engine. Without WebGL2 each keeps its CSS look.</p>
		</header>

		{#if !only || only === 'core'}
		<section data-probe="buttons" class="flex flex-col gap-6">
			<h2 class="text-lg font-semibold">GlassButton</h2>
			{#each materials as material (material)}
				<div class="flex flex-wrap items-center gap-4">
					<span class="w-16 text-sm font-medium">{material}</span>
					{#each sizes as size (size)}
						<GlassButton {material} {size} class={material === 'tinted' ? 'bg-blue-600 text-white' : ''} label={`Size ${size}`} />
					{/each}
					<GlassButton {material} class={material === 'tinted' ? 'bg-neutral-900 text-white' : ''} label="Continue" icon={arrow} />
				</div>
			{/each}
			<div class="flex flex-wrap items-center gap-4">
				<span class="w-16 text-sm font-medium">more</span>
				<GlassButton data-probe="save" size="lg" label={saved ? 'Saved' : 'Save'} icon={saved ? check : arrow} onclick={() => (saved = !saved)} />
				<GlassButton size="lg" class="rounded-xl" label="Own corners" />
				<GlassButton size="lg" disabled label="Disabled" />
				<GlassButton data-probe="link" size="lg" label="A link">
					{#snippet render({ props, state, children })}
						<a {...props} href="#menus">{@render children?.(state)}</a>
					{/snippet}
				</GlassButton>
				<GlassButton size="lg" material="tinted" class="bg-emerald-500 text-white" onclick={() => new Promise((done) => setTimeout(done, 1200))}>
					Pending for a moment
				</GlassButton>
			</div>
		</section>

		<section data-probe="attachment" class="flex flex-col gap-4">
			<h2 class="text-lg font-semibold">glass() on your own element</h2>
			<div class="flex flex-wrap items-center gap-4">
				{#if attached}
					<a
						data-probe="own"
						href="#menus"
						class="inline-flex h-12 items-center rounded-full border border-black/10 bg-white/60 px-6 font-semibold data-[glass-tone=dark]:text-white"
						{@attach glass(() => ({ material: 'clear', tint }))}>An anchor with glass attached</a
					>
				{:else}
					<a data-probe="own" href="#menus" class="inline-flex h-12 items-center rounded-full border border-black/10 bg-white/60 px-6 font-semibold"
						>An anchor without it</a
					>
				{/if}
				<label class="flex items-center gap-2 text-sm font-medium">
					<input data-probe="toggle" type="checkbox" bind:checked={attached} /> attached
				</label>
				<label class="flex items-center gap-2 text-sm font-medium">
					tint <input type="range" min="0" max="1" step="0.05" bind:value={tint} />
				</label>
				<!-- A row's faint hover wash under the glass: the glass reads the colour it makes over the page, not black. -->
				<div class="rounded-2xl bg-black/5 p-2">
					<a data-probe="washed" href="#menus" class="inline-flex h-12 items-center rounded-full px-6 font-semibold" {@attach glass({ material: 'clear' })}>On a faint wash</a>
				</div>
			</div>
		</section>

		<section id="menus" data-probe="menus" class="flex flex-col gap-4">
			<h2 class="text-lg font-semibold">GlassDropdownMenu</h2>
			<div class="flex flex-wrap items-start gap-10">
				{#each overs as over (over)}
					<div class="flex flex-col gap-2">
						<span class="text-sm font-medium">{over ? `over="${over}"` : 'on a neck'}</span>
						<GlassDropdownMenu {over}>
							<GlassDropdownMenuTrigger data-probe="trigger-{over ?? 'neck'}" label="Options" />
							<GlassDropdownMenuContent data-probe="content-{over ?? 'neck'}">
								<GlassDropdownMenuItem onSelect={() => (chosen = 'Rename')}>Rename</GlassDropdownMenuItem>
								<GlassDropdownMenuItem onSelect={() => (chosen = 'Duplicate')}>Duplicate</GlassDropdownMenuItem>
								<GlassDropdownMenuItem disabled>Archive</GlassDropdownMenuItem>
								<GlassDropdownMenuSeparator />
								<GlassDropdownMenuItem destructive onSelect={() => (chosen = 'Delete')}>Delete</GlassDropdownMenuItem>
							</GlassDropdownMenuContent>
						</GlassDropdownMenu>
					</div>
				{/each}
			</div>
			<p class="text-sm font-medium">Chosen: <span data-probe="chosen">{chosen}</span></p>
		</section>

		<section data-probe="lens" class="flex flex-col gap-4 pb-64">
			<h2 class="text-lg font-semibold">glassLens() on your own options</h2>
			<div
				role="radiogroup"
				aria-label="View"
				class="relative isolate inline-flex w-fit rounded-full bg-neutral-900/80 p-1"
				{@attach glassLens(() => ({ value: view }))}
			>
				{#each views as option (option)}
					<button
						type="button"
						role="radio"
						aria-checked={option === view}
						class="relative h-10 rounded-full px-5 text-sm font-semibold {option === view ? 'text-neutral-900 [[data-glass-traveling]_&]:text-white' : 'text-white'}"
						onclick={() => (view = option)}
					>
						{#if option === view}
							<span data-glass-highlight class="absolute inset-0 rounded-full bg-white [[data-glass-moving]_&]:opacity-0"></span>
						{/if}
						<span class="relative z-20">{option}</span>
					</button>
				{/each}
			</div>
		</section>
		{/if}
		{#each sections.filter((s) => !only || s.name === only) as { name, Section } (name)}
			<Section />
		{/each}
	</div>
</main>
