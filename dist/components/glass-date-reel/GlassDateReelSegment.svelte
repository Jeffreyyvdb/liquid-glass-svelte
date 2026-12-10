<!-- Upstream's `Segment`: UI SDK's Date Input segment, or Time Input's with `mode="time"`. -->
<script lang="ts">
	import { DateInputSegment } from '@ui-sdk/svelte/date-input';
	import { TimeInputSegment } from '@ui-sdk/svelte/time-input';
	import type { ComponentProps } from 'svelte';
	import type { GlassDateReelMode } from './reels';

	let { mode, ...props }: { mode: GlassDateReelMode } & ComponentProps<typeof DateInputSegment> = $props();
</script>

{#if mode === 'time'}
	<TimeInputSegment {...props as ComponentProps<typeof TimeInputSegment>} />
{:else}
	<DateInputSegment {...props} />
{/if}
