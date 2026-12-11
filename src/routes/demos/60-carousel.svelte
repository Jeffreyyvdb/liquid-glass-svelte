<!--
	GlassCarousel, as upstream's two demos show it (`glass-carousel-basic.tsx`, `glass-carousel-vertical.tsx`),
	and once more with the controls the kit fills in and nothing that turns by itself.
-->
<script lang="ts">
	import { GlassCarousel, GlassCarouselControls, GlassCarouselIndicators, GlassCarouselItem, GlassCarouselPlay, GlassCarouselSlides } from '#lib';

	const BACKDROPS = [
		{ wall: 'bg-[#F6EDDC]', table: 'bg-[#EADCC2]', plate: 'bg-[#FBF7EC]' },
		{ wall: 'bg-[#B5302F]', table: 'bg-[#9E2828]', plate: 'bg-[#CC4A45]' },
		{ wall: 'bg-[#CFE5EE]', table: 'bg-[#B9D5E1]', plate: 'bg-[#E8F3F7]' },
		{ wall: 'bg-[#26262A]', table: 'bg-[#1B1B1D]', plate: 'bg-[#3A3A3F]' },
		{ wall: 'bg-[#F4D58D]', table: 'bg-[#E8C26E]', plate: 'bg-[#FAE6B4]' },
		{ wall: 'bg-[#0F3D26]', table: 'bg-[#0B301E]', plate: 'bg-[#1B5236]' },
		{ wall: 'bg-[#F7CFCB]', table: 'bg-[#EFBAB5]', plate: 'bg-[#FBE3E0]' }
	];
	const SEEDS = ['top-[24%] left-[23.7%]', 'top-[45%] left-[34.2%]', 'top-[52.5%] left-[48.5%]', 'top-[45%] left-[62.8%]', 'top-[24%] left-[73.3%]', 'top-[17%] left-[37.8%]', 'top-[25.5%] left-[48.5%]', 'top-[17%] left-[59.2%]'];

	let page = $state(1);
</script>

<!-- What every slide shows: the same slice of watermelon, in flat colour, drawn with plain boxes
	and circles. Only what is behind it changes from slide to slide: the wall, the table, the plate. -->
{#snippet watermelon({ wall, table, plate }: (typeof BACKDROPS)[number])}
	<div class="relative size-full {wall}">
		<span class="absolute inset-x-0 bottom-0 h-[30%] {table}"></span>
		<span class="absolute bottom-[19%] left-[14%] h-[10%] w-[72%] rounded-[50%] {plate}"></span>
		<!-- The slice, twice as wide as it is tall: rind, pith, flesh and its seeds. -->
		<span class="absolute bottom-[24%] left-[11%] aspect-[2/1] w-[78%]">
			<span class="absolute inset-0 rounded-b-full bg-[#1F6B3F]"></span>
			<span class="absolute inset-x-[3%] top-0 bottom-[6%] rounded-b-full bg-[#7DB85A]"></span>
			<span class="absolute inset-x-[5.5%] top-0 bottom-[11%] rounded-b-full bg-[#F7F3E3]"></span>
			<span class="absolute inset-x-[8%] top-0 bottom-[16%] rounded-b-full bg-[#E0383E]"></span>
			{#each SEEDS as seed (seed)}
				<span class="absolute h-[9%] w-[3%] rounded-full bg-[#1B1B1D] {seed}"></span>
			{/each}
		</span>
	</div>
{/snippet}

{#snippet caption()}
	<div class="grid gap-y-px px-1">
		<h4 class="truncate text-[13px] leading-[1.1] font-medium text-neutral-900">Watermelon</h4>
		<p class="truncate text-xs leading-[1.4] text-neutral-600">Not just a fruit</p>
	</div>
{/snippet}

<section id="carousel" data-probe="carousel" class="flex flex-col gap-10 pb-24">
	<h2 class="text-lg font-semibold">GlassCarousel</h2>

	<!-- Drag the row, flick it, use the arrow keys, or tap a neighbour. The controls are written out
		here to leave previous and next out: an empty GlassCarouselControls brings them too. -->
	<div class="flex flex-col gap-2">
		<span class="text-sm font-medium">bend, an interval, play and the dots</span>
		<GlassCarousel data-probe="carousel-basic" aria-label="Not just a fruit" interval={3000} defaultPage={2} slideSize="min(72cqw, 308px)">
			<GlassCarouselSlides bend>
				{#each BACKDROPS as backdrop (backdrop.wall)}
					<GlassCarouselItem>
						<article class="grid gap-3">
							<div class="aspect-square overflow-hidden rounded-[20px]">{@render watermelon(backdrop)}</div>
							{@render caption()}
						</article>
					</GlassCarouselItem>
				{/each}
			</GlassCarouselSlides>
			<GlassCarouselControls class="justify-center">
				<GlassCarouselPlay />
				<GlassCarouselIndicators />
			</GlassCarouselControls>
		</GlassCarousel>
	</div>

	<div class="flex flex-col gap-2">
		<span class="text-sm font-medium">the kit's own controls, <code>bind:page</code>: slide <span data-probe="carousel-page">{page}</span></span>
		<GlassCarousel data-probe="carousel-plain" aria-label="Plain slides" bind:page>
			<GlassCarouselSlides>
				{#each BACKDROPS.slice(0, 5) as backdrop (backdrop.wall)}
					<GlassCarouselItem>
						<div class="aspect-square overflow-hidden rounded-[20px]">{@render watermelon(backdrop)}</div>
					</GlassCarouselItem>
				{/each}
			</GlassCarouselSlides>
			<GlassCarouselControls />
		</GlassCarousel>
	</div>

	<!-- The same carousel standing up: a column of slides, and an empty GlassCarouselControls on its
		two sides, at the middle of its height. -->
	<div class="flex flex-col gap-2">
		<span class="text-sm font-medium">vertical</span>
		<div class="flex w-full items-center justify-center">
			<GlassCarousel data-probe="carousel-vertical" orientation="vertical" aria-label="Not just a fruit, standing up" interval={3000} defaultPage={2} class="max-w-[24.5rem]">
				<GlassCarouselSlides bend>
					{#each BACKDROPS as backdrop (backdrop.wall)}
						<GlassCarouselItem>
							<article class="grid size-full grid-rows-[minmax(0,1fr)_auto] gap-3">
								<div class="overflow-hidden rounded-[20px]">{@render watermelon(backdrop)}</div>
								{@render caption()}
							</article>
						</GlassCarouselItem>
					{/each}
				</GlassCarouselSlides>
				<GlassCarouselControls />
			</GlassCarousel>
		</div>
	</div>
</section>
