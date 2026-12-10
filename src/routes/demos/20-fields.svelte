<script lang="ts">
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { GlassDateReel, GlassInput, GlassInputError, GlassSearch, GlassSelect, GlassTabs, type GlassSearchLayer } from '#lib';

	const ranges = [
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month' },
		{ value: 'year', label: 'Year' }
	];
	let range = $state('week');

	const roles = [
		// A snippet label, as an app with an icon beside a name writes one: the keyboard still reaches it.
		{ value: 'admin', label: adminLabel },
		{ value: 'editor', label: 'Editor' },
		{ value: 'viewer', label: 'Viewer' },
		{ value: 'guest', label: 'Guest (disabled)', disabled: true }
	];
	let role = $state<string | null>(null);

	let email = $state('');
	let submitted = $state('nothing yet');
	let shown = $state(false);

	const files = ['Quarterly report.pdf', 'Notes from Monday.txt', 'Budget 2027.xlsx', 'Holiday photos.zip', 'Roadmap.md'];
	const layers: GlassSearchLayer[] = [
		{
			value: 'apps',
			label: 'Apps',
			icon: grid,
			items: [
				{ value: 'notes', label: 'Notes', description: 'Write things down' },
				{ value: 'calendar', label: 'Calendar', keywords: ['dates', 'agenda'] },
				{ value: 'mail', label: 'Mail' },
				{ value: 'music', label: 'Music' }
			]
		},
		{
			value: 'files',
			label: 'Files',
			icon: folder,
			search: (query, signal) =>
				new Promise((done, fail) => {
					const id = setTimeout(() => done(files.filter((name) => name.toLowerCase().includes(query.toLowerCase())).map((name) => ({ value: name, label: name }))), 250);
					signal.addEventListener('abort', () => (clearTimeout(id), fail(signal.reason)));
				})
		},
		{
			value: 'people',
			label: 'People',
			icon: person,
			items: [
				{ value: 'nora', label: 'Nora Vance' },
				{ value: 'noel', label: 'Noel Park', description: 'Design' },
				{ value: 'sam', label: 'Sam Okafor' }
			]
		},
		{ value: 'web', label: 'Web', icon: globe, items: [{ value: 'news', label: 'News' }] }
	];
	let opened = $state('nothing yet');

	let stamp = $state<string | null>('2026-12-10T09:00');
	let day = $state<string | null>('2026-12-10');
	let clock = $state<string | null>('09:00');
</script>

<section data-probe="fields-tabs" class="flex flex-col gap-6">
	<h2 class="text-lg font-semibold">GlassTabs</h2>
	<div data-probe="tabs" class="flex flex-wrap items-center gap-6">
		<GlassTabs aria-label="Range" size="lg" bind:value={range} options={ranges} />
		<span class="text-sm font-medium">Range: <span data-probe="tabs-value">{range}</span></span>
	</div>
</section>

<section data-probe="fields-select" class="flex flex-col gap-6">
	<h2 class="text-lg font-semibold">GlassSelect</h2>
	<div class="flex flex-wrap items-start gap-6">
		<div data-probe="select">
			<GlassSelect label="Role" placeholder="Pick a role" options={roles} bind:value={role} />
		</div>
		<span class="text-sm font-medium">Role: <span data-probe="select-value">{role ?? 'none'}</span></span>
	</div>
</section>

{#snippet adminLabel()}<span class="inline-flex items-center gap-2">★ Admin</span>{/snippet}

{#snippet mail()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<rect x="3" y="5" width="18" height="14" rx="2" />
		<path d="m3 7 9 6 9-6" />
	</svg>
{/snippet}

<section data-probe="fields-input" class="flex flex-col gap-6">
	<h2 class="text-lg font-semibold">GlassInput</h2>
	<div class="flex flex-wrap items-start gap-6">
		<GlassInput data-probe="input" aria-label="Name" placeholder="Name" bind:value={email} clearLabel="Clear name" />
		<GlassInput data-probe="input-start" aria-label="Website" start="https://" end=".com" defaultValue="example" clearLabel="Clear website" />
		<GlassInput data-probe="input-icon" aria-label="Email address" size="lg" type="email" placeholder="Email" clearLabel="Clear email">
			{#snippet start()}{@render mail()}{/snippet}
		</GlassInput>
		<GlassInput data-probe="input-sm" aria-label="Small" size="sm" placeholder="Small" class="w-40" />
		<GlassInput aria-label="Disabled" placeholder="Disabled" disabled defaultValue="Nope" />
	</div>
	<p class="text-sm font-medium">Typed: <span data-probe="input-value">{email}</span></p>
	<form
		data-probe="input-form"
		class="flex flex-col gap-4"
		onsubmit={(event) => {
			event.preventDefault();
			submitted = 'submitted';
		}}
	>
		<Field name="email" class="flex flex-col gap-2">
			<FieldLabel class="text-sm font-medium">Email</FieldLabel>
			<GlassInput data-probe="input-field" type="email" required placeholder="you@example.com" clearLabel="Clear email" />
			<GlassInputError match="valueMissing" onShownChange={(on) => (shown = on)}>Enter your email.</GlassInputError>
			<GlassInputError match="typeMismatch">That is not an email address.</GlassInputError>
		</Field>
		<div class="flex items-center gap-4">
			<button type="submit" data-probe="input-submit" class="h-10 w-fit rounded-full bg-neutral-900 px-5 text-sm font-semibold text-white">Submit</button>
			<span class="text-sm font-medium">Form: <span data-probe="input-submitted">{submitted}</span>, pill: <span data-probe="input-pill">{shown ? 'shown' : 'hidden'}</span></span>
		</div>
	</form>
</section>

<section data-probe="fields-datereel" class="flex flex-col gap-6">
	<h2 class="text-lg font-semibold">GlassDateReel</h2>
	<div class="flex flex-wrap items-start gap-10">
		<div data-probe="datereel">
			<GlassDateReel aria-label="Send at" bind:value={stamp} />
		</div>
		<span class="text-sm font-medium">Send at: <span data-probe="datereel-value">{stamp ?? 'none'}</span></span>
	</div>
	<div class="flex flex-wrap items-start gap-10">
		<div data-probe="datereel-date">
			<GlassDateReel mode="date" aria-label="Day" min="2026-01-01" max="2027-12-31" bind:value={day} />
		</div>
		<span class="text-sm font-medium">Day: <span data-probe="datereel-date-value">{day ?? 'none'}</span></span>
		<div data-probe="datereel-time">
			<GlassDateReel mode="time" aria-label="Time" minuteStep={5} hourCycle={24} bind:value={clock} />
		</div>
		<span class="text-sm font-medium">Time: <span data-probe="datereel-time-value">{clock ?? 'none'}</span></span>
		<div data-probe="datereel-now">
			<GlassDateReel mode="date" aria-label="Today" name="today" intro={false} />
		</div>
	</div>
</section>

{#snippet grid()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<rect x="3" y="3" width="7" height="7" rx="1.5" />
		<rect x="14" y="3" width="7" height="7" rx="1.5" />
		<rect x="3" y="14" width="7" height="7" rx="1.5" />
		<rect x="14" y="14" width="7" height="7" rx="1.5" />
	</svg>
{/snippet}
{#snippet folder()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
	</svg>
{/snippet}
{#snippet person()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<circle cx="12" cy="8" r="4" />
		<path d="M4 21a8 8 0 0 1 16 0" />
	</svg>
{/snippet}
{#snippet globe()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<circle cx="12" cy="12" r="9" />
		<path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
	</svg>
{/snippet}

<section data-probe="fields-search" class="flex min-h-[26rem] flex-col gap-6">
	<h2 class="text-lg font-semibold">GlassSearch</h2>
	<div class="flex flex-wrap items-start gap-6">
		<div data-probe="search">
			<GlassSearch
				label="Search"
				placeholder="Search"
				{layers}
				layersAfter={600}
				class="w-96"
				onAction={(item, layer) => (opened = `${layer.value}/${item.value}`)}
			/>
		</div>
	</div>
	<p class="mt-16 text-sm font-medium">Opened: <span data-probe="search-opened">{opened}</span></p>
</section>
