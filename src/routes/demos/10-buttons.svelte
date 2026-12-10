<script lang="ts">
	import {
		GlassActionButton,
		GlassBadge,
		GlassButtonGroup,
		GlassButtonGroupItem,
		GlassButtonGroupSeparator,
		GlassButtonGroupText,
		GlassDropdownMenu,
		GlassDropdownMenuContent,
		GlassDropdownMenuItem,
		GlassDropdownMenuSeparator,
		GlassDropdownMenuTrigger,
		GlassSlideToConfirm
	} from '#lib';

	const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
	const sizes = ['sm', 'md', 'lg'] as const;
	// The wave in blue: deep, vivid, light and pale, as `colors` reads them.
	const BLUE = ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff'];

	const palette = [
		{ label: 'Open', badge: 'bg-emerald-600 text-white', dot: '#a7f3d0' },
		{ label: 'Sale', badge: 'bg-rose-600 text-white', dot: '#fecdd3' },
		{ label: 'Soon', badge: 'bg-amber-400 text-neutral-900', dot: '#78350f' },
		{ label: 'Pro', badge: 'bg-violet-600 text-white', dot: '#ddd6fe' }
	];
	const bands = ['bg-[#0a84ff]', 'bg-[#ff375f]', 'bg-[#ffd60a]', 'bg-[#30d158]'];

	let run = $state(0);
	let deploys = $state(0);
	let failure = $state('no failure yet');
	let published = $state(false);
	let zoom = $state(3);
	let said = $state('nothing yet');
	let sent = $state(0);
	let stopped = $state(0);
	let refused = $state('not refused');
</script>

{#snippet glyph(path: string)}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d={path} />
	</svg>
{/snippet}

<section data-probe="family-badge" class="flex flex-col gap-6">
	<h2 class="text-lg font-semibold">GlassBadge</h2>
	<div class="flex flex-wrap items-start gap-12">
		<!-- A plain card with one badge on its corner. Hover the card: the text flows faster. -->
		<div data-probe="badge-card" class="relative w-64 rounded-[28px] border border-neutral-950/15 bg-white/70 p-6">
			<p class="text-2xl">November</p>
			<p class="mt-2 text-sm leading-relaxed text-neutral-600">Sliders, switches and checkboxes, now in liquid glass.</p>
			<GlassBadge class="absolute -top-2.5 -right-2.5 bg-orange-600" label="New" />
		</div>
		<!-- Clearer glass over colour: a lower `tint` lets the bands of the cover show in the glass. -->
		<div data-probe="badge-clear" class="relative isolate w-72 overflow-hidden rounded-[32px] p-7 pt-24">
			<div aria-hidden="true" class="absolute inset-0 -z-10 flex">
				{#each bands as band (band)}<span class="flex-1 {band}"></span>{/each}
			</div>
			<p class="text-2xl font-semibold tracking-tight text-white">Colour Fields</p>
			<p class="mt-1 text-[15px] text-white/80">Tonight, 21:00 · Hall B</p>
			<GlassBadge class="absolute top-5 left-5 w-24 bg-black text-white" tint={0.35} speed={0.25} dotColor="#ffd60a" label="Sold out" />
		</div>
		<div class="grid w-72 grid-cols-2 gap-2">
			{#each palette as swatch (swatch.label)}
				<div class="relative flex flex-col items-center gap-3 rounded-3xl bg-white/80 px-4 py-6">
					<GlassBadge class={swatch.badge} dotColor={swatch.dot} label={swatch.label} />
					<code class="text-xs text-neutral-600">{swatch.badge.split(' ')[0]}</code>
				</div>
			{/each}
		</div>
		<!-- Without a position class the badge sits in the line like any inline element. -->
		<div data-probe="badge-inline" class="relative flex w-64 items-center gap-2.5 rounded-2xl bg-white/80 px-5 py-4">
			<span class="text-[17px] font-semibold tracking-tight">Team</span>
			<GlassBadge class="w-[72px] bg-violet-600" dotColor="#c4b5fd" label="Popular" />
		</div>
	</div>
</section>

<section data-probe="family-action" class="flex flex-col gap-6">
	<h2 class="text-lg font-semibold">GlassActionButton</h2>
	<div class="flex flex-wrap items-center gap-x-10 gap-y-6">
		<div class="flex flex-col items-start gap-3">
			<GlassActionButton
				data-probe="action"
				resetKey={run}
				size="lg"
				material="tinted"
				class="bg-[#0a6cff] text-white"
				label="Deploy to production"
				pendingLabel="Deploying"
				successLabel="Deployed"
				onAction={async () => {
					deploys++;
					await wait(900);
				}}
			/>
			<button data-probe="action-restart" type="button" class="cursor-pointer text-sm text-neutral-700 hover:text-neutral-900" onclick={() => run++}>Start over</button>
			<span class="text-sm">Deploys started: <span data-probe="action-runs">{deploys}</span></span>
		</div>
		<GlassActionButton
			data-probe="action-reset"
			size="lg"
			material="tinted"
			class="bg-blue-600 text-white"
			label="Add to cart"
			pendingLabel="Adding"
			successLabel="Added"
			resetAfter={1500}
			onAction={() => wait(600)}
		>
			{#snippet icon()}
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
			{/snippet}
		</GlassActionButton>
		<div class="flex flex-col items-start gap-2">
			<GlassActionButton
				data-probe="action-fails"
				size="lg"
				material="tinted"
				class="bg-rose-600 text-white"
				label="Send (fails)"
				pendingLabel="Sending"
				errorLabel="Not sent, retry"
				onAction={() => wait(500).then(() => Promise.reject(new Error('Offline')))}
				onActionError={(error) => (failure = String((error as Error).message))}
			/>
			<span class="text-sm">Error: <span data-probe="action-failure">{failure}</span></span>
		</div>
		<GlassActionButton data-probe="action-clear" size="md" label="Clear glass" pendingLabel="Working" successLabel="Done" onAction={() => wait(500)} />
		<GlassActionButton data-probe="action-small" size="sm" material="tinted" class="bg-emerald-600 text-white" label="Small" onAction={() => wait(300)} />
	</div>
	<!-- `sweep`: the page leans in towards the button while the action runs, and a ring crosses it as the success lands. -->
	<div class="flex flex-wrap items-center gap-6">
		<GlassActionButton
			data-probe="action-sweep"
			size="lg"
			material="tinted"
			class="bg-[#0a6cff] text-white"
			label="Publish"
			pendingLabel="Publishing"
			successLabel="Published"
			onAction={() => wait(300)}
			sweep={{ from: 'center', colors: BLUE, change: () => (published = true) }}
		/>
		<span class="text-sm">Page: <span data-probe="action-published">{published ? 'published' : 'draft'}</span></span>
	</div>
</section>

<section data-probe="family-group" class="flex flex-col gap-8">
	<h2 class="text-lg font-semibold">GlassButtonGroup</h2>
	<!-- The actions of a message: some share a body of glass, some stand apart. The three dots are a menu: the group is its anchor. -->
	<div class="@container relative isolate flex min-h-40 items-center">
		<GlassButtonGroup groups data-probe="group-message" aria-label="Message">
			<GlassButtonGroup class="bg-neutral-900 text-white">
				<GlassButtonGroupItem data-probe="item-back" reveal="Back">{@render glyph('M19 12H5M12 19l-7-7 7-7')}</GlassButtonGroupItem>
			</GlassButtonGroup>
			<GlassButtonGroup data-probe="group-pair">
				<GlassButtonGroupItem data-probe="item-archive" reveal="Archive" class="@min-[440px]:[--glass-open:1]">
					{@render glyph('M3 4h18v4H3zM5 8v12h14V8M10 12h4')}
				</GlassButtonGroupItem>
				<GlassButtonGroupItem data-probe="item-report" reveal="Report" class="@min-[440px]:[--glass-open:1]">
					{@render glyph('M4 22V4M4 4h13l-2 4 2 4H4')}
				</GlassButtonGroupItem>
			</GlassButtonGroup>
			<GlassButtonGroup material="clear">
				<GlassButtonGroupItem data-probe="item-snooze" reveal="Snooze">{@render glyph('M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z')}</GlassButtonGroupItem>
			</GlassButtonGroup>
			<GlassDropdownMenu>
				<GlassButtonGroup data-probe="group-more">
					<GlassDropdownMenuTrigger>
						{#snippet render({ props })}
							<GlassButtonGroupItem data-probe="item-more" aria-label="More" class="px-0" {...props}>{@render glyph('M5 12h.01M12 12h.01M19 12h.01')}</GlassButtonGroupItem>
						{/snippet}
					</GlassDropdownMenuTrigger>
				</GlassButtonGroup>
				<GlassDropdownMenuContent data-probe="group-menu" align="end">
					<GlassDropdownMenuItem onSelect={() => (said = 'Mark as read')}>Mark as read</GlassDropdownMenuItem>
					<GlassDropdownMenuItem onSelect={() => (said = 'Add label')}>Add label</GlassDropdownMenuItem>
					<GlassDropdownMenuItem onSelect={() => (said = 'Mute thread')}>Mute thread</GlassDropdownMenuItem>
					<GlassDropdownMenuSeparator />
					<GlassDropdownMenuItem destructive onSelect={() => (said = 'Delete')}>Delete</GlassDropdownMenuItem>
				</GlassDropdownMenuContent>
			</GlassDropdownMenu>
		</GlassButtonGroup>
	</div>
	<p class="text-sm font-medium">Chosen: <span data-probe="group-said">{said}</span></p>

	<!-- Tinted, split, text and sizes. -->
	<div class="flex flex-wrap items-center gap-4">
		<GlassButtonGroup data-probe="group-split" size="lg" class="bg-blue-600 text-white" aria-label="Follow">
			<GlassButtonGroupItem>Follow</GlassButtonGroupItem>
			<GlassButtonGroupSeparator />
			<GlassButtonGroupItem aria-label="Follow options">{@render glyph('M6 9l6 6 6-6')}</GlassButtonGroupItem>
		</GlassButtonGroup>
		<GlassButtonGroup size="lg" class="bg-neutral-900 text-white" aria-label="Branch">
			<GlassButtonGroupText>main</GlassButtonGroupText>
			<GlassButtonGroupSeparator />
			<GlassButtonGroupItem>
				{@render glyph('M9 9h11v11H9zM5 15V5h10')}
				Copy
			</GlassButtonGroupItem>
		</GlassButtonGroup>
		{#each sizes as size (size)}
			<GlassButtonGroup {size} class="bg-emerald-600 text-white" aria-label="Edit {size}">
				<GlassButtonGroupItem>Cut</GlassButtonGroupItem>
				<GlassButtonGroupItem>Copy</GlassButtonGroupItem>
				<GlassButtonGroupItem disabled>Paste</GlassButtonGroupItem>
			</GlassButtonGroup>
		{/each}
	</div>

	<!-- Vertical: the zoom control of a map. -->
	<div class="flex flex-wrap items-center gap-10">
		<div class="relative isolate flex h-72 w-72 items-center justify-end overflow-hidden rounded-3xl bg-stone-200 pr-8">
			<div aria-hidden="true" class="absolute inset-0 -z-10">
				<span class="absolute top-0 right-0 h-28 w-40 bg-sky-400"></span>
				<span class="absolute right-16 bottom-0 h-32 w-32 bg-emerald-400"></span>
				<span class="absolute top-8 left-8 h-20 w-28 rounded-xl bg-stone-300"></span>
				<span class="absolute inset-x-0 top-32 h-5 bg-white"></span>
				<span class="absolute inset-y-0 right-16 w-5 bg-white"></span>
				<span class="absolute top-12 left-12 text-sm font-semibold text-stone-500">Zoom <span data-probe="zoom">{zoom}</span></span>
			</div>
			<GlassButtonGroup data-probe="group-vertical" aria-label="Map" orientation="vertical" size="lg">
				<GlassButtonGroupItem data-probe="zoom-in" aria-label="Zoom in" disabled={zoom === 5} onclick={() => zoom++} class="px-0">{@render glyph('M12 5v14M5 12h14')}</GlassButtonGroupItem>
				<GlassButtonGroupItem data-probe="zoom-out" aria-label="Zoom out" disabled={zoom === 1} onclick={() => zoom--} class="px-0">{@render glyph('M5 12h14')}</GlassButtonGroupItem>
				<GlassButtonGroupSeparator />
				<GlassButtonGroupItem aria-label="My location" class="px-0">{@render glyph('M12 2v4M12 18v4M2 12h4M18 12h4M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0')}</GlassButtonGroupItem>
			</GlassButtonGroup>
		</div>
	</div>
</section>

<section data-probe="family-slide" class="flex flex-col gap-6 pb-32">
	<h2 class="text-lg font-semibold">GlassSlideToConfirm</h2>
	<div class="flex flex-wrap items-start gap-x-12 gap-y-8">
		<div data-probe="slide-send" class="w-80">
			<GlassSlideToConfirm
				label="Slide to send $240"
				pendingLabel="Sending"
				successLabel="Sent"
				errorLabel="Not sent, slide to retry"
				onConfirm={async () => {
					await wait(700);
					sent++;
				}}
			/>
		</div>
		<div data-probe="slide-stop" class="flex w-72 flex-col gap-3">
			<button type="button" class="h-24 w-full cursor-pointer rounded-full bg-orange-500 text-xl font-semibold text-white outline-none">Snooze</button>
			<GlassSlideToConfirm
				size="xl"
				fill={false}
				mirror
				fillClass="bg-neutral-900 text-white"
				successLabel="Stopped"
				resetAfter={1800}
				label="Slide to stop"
				onConfirm={() => void stopped++}
			>
				{#snippet icon()}<span class="size-7 rounded-md bg-current"></span>{/snippet}
			</GlassSlideToConfirm>
		</div>
		<div data-probe="slide-fails" class="w-80">
			<GlassSlideToConfirm
				size="sm"
				label="Slide to pay"
				pendingLabel="Paying"
				errorLabel="Declined, slide to retry"
				fillClass="bg-rose-600 text-white"
				onConfirm={() => wait(400).then(() => Promise.reject(new Error('Declined')))}
				onConfirmError={(error) => (refused = String((error as Error).message))}
			/>
			<p class="mt-2 text-sm">Refused: <span data-probe="slide-refused">{refused}</span></p>
		</div>
		<div data-probe="slide-disabled" class="w-80">
			<GlassSlideToConfirm size="lg" disabled label="Slide to unlock" onConfirm={() => void sent++} />
		</div>
	</div>
	<p class="text-sm font-medium">
		Sent: <span data-probe="slide-sent">{sent}</span>, stopped: <span data-probe="slide-stopped">{stopped}</span>
	</p>
</section>
