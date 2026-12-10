<script lang="ts">
	import {
		GlassCard,
		GlassDialog,
		GlassDialogClose,
		GlassDialogContent,
		GlassDialogDescription,
		GlassDialogFooter,
		GlassDialogTitle,
		GlassDialogTrigger,
		GlassMenu,
		GlassMenuCheckboxItem,
		GlassMenuContent,
		GlassMenuGroup,
		GlassMenuItem,
		GlassMenuLabel,
		GlassMenuRadioGroup,
		GlassMenuRadioItem,
		GlassMenuSeparator,
		GlassMenuShortcut,
		GlassMenuSub,
		GlassMenuSubContent,
		GlassMenuSubTrigger,
		GlassMenuTrigger,
		GlassPopover,
		GlassPopoverClose,
		GlassPopoverContent,
		GlassPopoverDescription,
		GlassPopoverTitle,
		GlassPopoverTrigger
	} from '#lib';

	let chosen = $state('nothing yet');
	let pinned = $state(true);
	let order = $state('name');
	let reminder = $state('none');
	let name = $state('Road trip');
	let renamed = $state('Road trip');
	let answer = $state('not asked');
	let dialogOpen = $state(false);
</script>

<section id="surfaces" data-probe="surfaces" class="flex flex-col gap-8 pb-72">
	<h2 class="text-lg font-semibold">Surfaces: GlassCard, GlassMenu, GlassPopover, GlassDialog</h2>

	<div class="flex flex-wrap items-start gap-10">
		<div class="flex flex-col items-start gap-2">
			<span class="text-sm font-medium">GlassCard</span>
			<GlassCard data-probe="card" class="w-64 p-5">
				<h3 class="text-base font-semibold">Frosted glass</h3>
				<p class="mt-1 text-sm opacity-70">Your content sits on it; its face frosts whatever lies behind the card.</p>
			</GlassCard>
		</div>
		<div class="flex flex-col items-start gap-2">
			<span class="text-sm font-medium">GlassCard, tinted</span>
			<GlassCard data-probe="card-tinted" material="tinted" class="w-64 bg-sky-500 p-5 text-white">
				<h3 class="text-base font-semibold">Tinted glass</h3>
				<p class="mt-1 text-sm opacity-80">It takes the card's own background colour.</p>
			</GlassCard>
		</div>
	</div>

	<div class="flex flex-wrap items-start gap-10">
		<div class="flex flex-col items-start gap-2">
			<span class="text-sm font-medium">GlassMenu</span>
			<GlassMenu>
				<GlassMenuTrigger data-probe="menu-trigger" aria-label="More">
					<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
					More
				</GlassMenuTrigger>
				<GlassMenuContent data-probe="menu-content" align="start">
					<GlassMenuItem onSelect={() => (chosen = 'Save')}>
						Save to library
						<GlassMenuShortcut>⌘S</GlassMenuShortcut>
					</GlassMenuItem>
					<GlassMenuCheckboxItem value="pinned" bind:checked={pinned}>Pinned</GlassMenuCheckboxItem>
					<GlassMenuSeparator />
					<GlassMenuGroup>
						<GlassMenuLabel>Sort by</GlassMenuLabel>
						<GlassMenuRadioGroup bind:value={order}>
							<GlassMenuRadioItem value="name">Name</GlassMenuRadioItem>
							<GlassMenuRadioItem value="date">Date</GlassMenuRadioItem>
						</GlassMenuRadioGroup>
					</GlassMenuGroup>
					<GlassMenuSeparator />
					<GlassMenuSub>
						<GlassMenuSubTrigger data-probe="menu-sub-trigger">Move to</GlassMenuSubTrigger>
						<GlassMenuSubContent data-probe="menu-sub-content">
							<GlassMenuItem onSelect={() => (chosen = 'Archive')}>Archive</GlassMenuItem>
							<GlassMenuItem onSelect={() => (chosen = 'Inbox')}>Inbox</GlassMenuItem>
						</GlassMenuSubContent>
					</GlassMenuSub>
					<GlassMenuItem destructive onSelect={() => (chosen = 'Delete')}>Delete</GlassMenuItem>
				</GlassMenuContent>
			</GlassMenu>
			<p class="text-sm font-medium">
				Chosen: <span data-probe="menu-chosen">{chosen}</span>, pinned: <span data-probe="menu-pinned">{pinned}</span>, order: <span data-probe="menu-order">{order}</span>
			</p>
		</div>

		<div class="flex flex-col items-start gap-2">
			<span class="text-sm font-medium">GlassPopover</span>
			<GlassPopover>
				<GlassPopoverTrigger data-probe="popover-trigger" label="Remind me" />
				<GlassPopoverContent data-probe="popover-content">
					<GlassPopoverTitle>Remind me</GlassPopoverTitle>
					<GlassPopoverDescription>Pick a moment, and it will be back then.</GlassPopoverDescription>
					<GlassPopoverClose data-probe="popover-hour" onclick={() => (reminder = 'in an hour')}>In an hour</GlassPopoverClose>
					<GlassPopoverClose variant="solid" onclick={() => (reminder = 'tomorrow')}>Tomorrow morning</GlassPopoverClose>
				</GlassPopoverContent>
			</GlassPopover>
			<p class="text-sm font-medium">Reminder: <span data-probe="popover-chosen">{reminder}</span></p>
		</div>

		<div class="flex flex-col items-start gap-2">
			<span class="text-sm font-medium">GlassDialog</span>
			<GlassDialog bind:open={dialogOpen}>
				<GlassDialogTrigger data-probe="dialog-trigger">Rename</GlassDialogTrigger>
				<GlassDialogContent data-probe="dialog-content">
					<GlassDialogTitle>Rename Board</GlassDialogTitle>
					<GlassDialogDescription>Everyone on the team will see the new name.</GlassDialogDescription>
					<input
						data-probe="dialog-input"
						aria-label="Board name"
						class="h-12 rounded-full border border-current/15 bg-current/5 px-5 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF]"
						bind:value={name}
					/>
					<GlassDialogFooter>
						<GlassDialogClose data-probe="dialog-cancel">Cancel</GlassDialogClose>
						<GlassDialogClose data-probe="dialog-save" variant="solid" onclick={() => (renamed = name)}>Save</GlassDialogClose>
					</GlassDialogFooter>
				</GlassDialogContent>
			</GlassDialog>
			<p class="text-sm font-medium">Name: <span data-probe="dialog-name">{renamed}</span>, open: <span data-probe="dialog-open">{dialogOpen}</span></p>
		</div>

		<div class="flex flex-col items-start gap-2">
			<span class="text-sm font-medium">GlassDialog alert</span>
			<GlassDialog alert>
				<GlassDialogTrigger data-probe="alert-trigger" material="tinted" class="bg-red-600 text-white">Delete board</GlassDialogTrigger>
				<GlassDialogContent data-probe="alert-content">
					<GlassDialogTitle>Delete this board?</GlassDialogTitle>
					<GlassDialogDescription>This cannot be undone.</GlassDialogDescription>
					<GlassDialogFooter>
						<GlassDialogClose data-probe="alert-cancel" onclick={() => (answer = 'cancelled')}>Cancel</GlassDialogClose>
						<GlassDialogClose data-probe="alert-delete" variant="destructive" onclick={() => (answer = 'deleted')}>Delete</GlassDialogClose>
					</GlassDialogFooter>
				</GlassDialogContent>
			</GlassDialog>
			<p class="text-sm font-medium">Answer: <span data-probe="alert-answer">{answer}</span></p>
		</div>
	</div>
</section>
