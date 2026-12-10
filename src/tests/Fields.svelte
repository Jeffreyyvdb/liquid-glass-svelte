<script lang="ts">
	import { GlassDateReel, GlassInput, GlassSearch, GlassSelect, GlassTabs } from '#lib';

	const { part }: { part: string } = $props();
</script>

{#if part === 'tabs'}
	<GlassTabs aria-label="Range" value="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]} />
{:else if part === 'select'}
	<GlassSelect label="Role" placeholder="Pick a role" value="editor" options={[{ value: 'admin', label: 'Admin' }, { value: 'editor', label: 'Editor' }]} />
{:else if part === 'select-mixed'}
	<GlassSelect label="Role" value="editor" options={[{ value: 'admin', label: grid }, { value: 'editor', label: 'Editor' }]} />
{:else if part === 'input'}
	<GlassInput aria-label="Name" placeholder="Name" start="https://" />
{:else if part === 'search'}
	<GlassSearch
		label="Search"
		placeholder="Search"
		layers={[
			{ value: 'apps', label: 'Apps', icon: grid, items: [{ value: 'notes', label: 'Notes' }] },
			{ value: 'people', label: 'People', icon: grid, items: [{ value: 'nora', label: 'Nora' }] }
		]}
	/>
{:else if part === 'now'}
	<GlassDateReel mode="date" aria-label="Day" name="day" />
{:else if part === 'time'}
	<GlassDateReel mode="time" aria-label="At" defaultValue="09:30" hourCycle={24} />
{:else}
	<GlassDateReel aria-label="Send at" defaultValue="2026-12-10T09:00" locale="en-US" />
{/if}

{#snippet grid()}
	<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" /></svg>
{/snippet}
