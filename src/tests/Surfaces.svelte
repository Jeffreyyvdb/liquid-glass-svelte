<script lang="ts">
	import {
		GlassCard,
		GlassDialog,
		GlassDialogClose,
		GlassDialogContent,
		GlassDialogTitle,
		GlassDialogTrigger,
		GlassMenu,
		GlassMenuContent,
		GlassMenuItem,
		GlassMenuTrigger,
		GlassPopover,
		GlassPopoverContent,
		GlassPopoverTitle,
		GlassPopoverTrigger
	} from '#lib';

	const { part }: { part: string } = $props();
</script>

{#if part === 'card'}
	<GlassCard class="w-64 p-5" tint={0.3} blur={0}>Card</GlassCard>
{:else if part === 'menu'}
	<GlassMenu>
		<GlassMenuTrigger aria-label="More">More</GlassMenuTrigger>
		<GlassMenuContent><GlassMenuItem>Save</GlassMenuItem></GlassMenuContent>
	</GlassMenu>
{:else if part === 'popover'}
	<GlassPopover>
		<GlassPopoverTrigger label="Remind me" />
		<GlassPopoverContent><GlassPopoverTitle>Remind me</GlassPopoverTitle></GlassPopoverContent>
	</GlassPopover>
{:else if part === 'dialog' || part === 'alert'}
	<GlassDialog alert={part === 'alert'}>
		<GlassDialogTrigger>Rename</GlassDialogTrigger>
		<GlassDialogContent><GlassDialogTitle>Rename Board</GlassDialogTitle></GlassDialogContent>
	</GlassDialog>
{:else if part === 'open-dialog'}
	<GlassDialog open>
		<GlassDialogContent><GlassDialogTitle>Rename Board</GlassDialogTitle></GlassDialogContent>
	</GlassDialog>
{:else}
	<GlassDialogClose type="submit" variant="solid">Save</GlassDialogClose>
{/if}
