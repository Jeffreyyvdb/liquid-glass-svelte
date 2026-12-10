<script lang="ts">
	import { flushSync } from 'svelte';
	import {
		GlassAccordion,
		GlassAccordionClose,
		GlassAccordionContent,
		GlassAccordionItem,
		GlassAccordionList,
		GlassAccordionNext,
		GlassAccordionPrevious,
		GlassAccordionTrigger,
		GlassButton,
		GlassToaster,
		sweepFrom,
		sweepPage,
		toast
	} from '#lib';

	const parts = [
		{ value: 'frost', title: 'Frost', text: 'The page behind the glass is blurred, and a share of the sharp page stays, heavier at the rim.' },
		{ value: 'bend', title: 'Bend', text: 'The rim bends what lies behind it towards the middle, the way a thick pane of glass does.' },
		{ value: 'tint', title: 'Tint', text: 'White over a light page, black over a dark one: the text takes the tone the glass ends up with.' },
		{ value: 'rim', title: 'Rim', text: 'A line of 0.3 px, black at 8% on light glass and white at 79% on dark.' }
	];
	const questions = [
		{ value: 'webgl', question: 'What if WebGL2 is not there?', answer: 'Each surface keeps its CSS look: a frosted panel with a border.' },
		{ value: 'motion', question: 'And with reduced motion?', answer: 'A pill or a tile takes its size at once and the content only fades.' },
		{ value: 'many', question: 'Can several be open at once?', answer: 'With `multiple`, each open tile stands apart from its neighbours.' }
	];

	let open = $state<string[]>([]);
	let tiles = $state<string[]>(['webgl']);
	let uploads = 0;
	const upload = () => new Promise<void>((resolve, reject) => setTimeout(++uploads % 2 ? resolve : () => reject(new Error('Network error')), 800));
	const send = () =>
		toast.promise(upload, {
			loading: 'Uploading photos…',
			success: { title: 'Photos uploaded', description: '12 photos added to Summer trip' },
			error: { title: 'Upload failed', description: 'Check your connection and try again.', action: { label: 'Retry', onAction: send } }
		});
	let undone = $state(0);

	let turned = $state(false);
	let turning = false;
	// The page waits for `work`, and `change` turns it inside the view transition: the new page has to be there when it returns, so it is flushed.
	const play = (button: Element) => {
		if (turning) return;
		turning = true;
		const work = new Promise((done) => setTimeout(done, 300));
		const change = () => {
			turning = false;
			flushSync(() => (turned = !turned));
		};
		if (!sweepPage({ ...sweepFrom(button), work, change })) work.then(change);
	};
</script>

<section data-probe="overlays" class="relative isolate flex flex-col gap-14 pb-40">
	<!-- Something for the glass to bend: plain discs and bars of colour behind the accordions. -->
	<div aria-hidden="true" class="absolute -z-10 inset-0">
		<div class="absolute top-10 left-[4%] size-64 rounded-full bg-rose-500"></div>
		<div class="absolute top-72 right-[6%] h-40 w-[60%] rounded-3xl bg-indigo-600"></div>
		<div class="absolute top-[640px] left-[20%] size-72 rounded-full bg-teal-400"></div>
		<div class="absolute top-[900px] right-[10%] size-60 rounded-full bg-amber-400"></div>
	</div>

	<section data-probe="accordions" class="flex flex-col gap-8">
		<h2 class="text-lg font-semibold">GlassAccordion</h2>
		<div class="flex flex-col gap-2">
			<span class="text-sm font-medium">pills, one open at a time</span>
			<GlassAccordion data-probe="accordion-single" bind:value={open} class="flex h-[30rem] max-w-xl items-center gap-4 px-4 sm:gap-6">
				<div class="flex flex-col gap-5">
					<GlassAccordionPrevious data-probe="accordion-previous" aria-label="Previous part" />
					<GlassAccordionNext data-probe="accordion-next" aria-label="Next part" />
				</div>
				<GlassAccordionList aria-label="The parts of a pane of glass">
					{#each parts as part (part.value)}
						<GlassAccordionItem value={part.value} data-probe="pill-{part.value}">
							<GlassAccordionTrigger>{part.title}</GlassAccordionTrigger>
							<GlassAccordionContent>
								<p><span class="font-medium">{part.title}.</span> {part.text}</p>
							</GlassAccordionContent>
						</GlassAccordionItem>
					{/each}
				</GlassAccordionList>
				<GlassAccordionClose data-probe="accordion-close" aria-label="Close" class="absolute end-4 top-4" />
			</GlassAccordion>
			<p class="text-sm font-medium">Open: <span data-probe="accordion-value">{open.join(', ') || 'none'}</span></p>
		</div>

		<div class="flex flex-col gap-2">
			<span class="text-sm font-medium">pills, several open at once</span>
			<GlassAccordion data-probe="accordion-pills-multiple" multiple class="flex max-w-xl items-start px-4 py-8">
				<GlassAccordionList aria-label="Frost, bend and tint">
					{#each parts.slice(0, 3) as part (part.value)}
						<GlassAccordionItem value={part.value} data-probe="pill-multiple-{part.value}">
							<GlassAccordionTrigger>{part.title}</GlassAccordionTrigger>
							<GlassAccordionContent>
								<p>{part.text}</p>
							</GlassAccordionContent>
						</GlassAccordionItem>
					{/each}
				</GlassAccordionList>
			</GlassAccordion>
		</div>

		<div class="flex flex-col gap-2">
			<span class="text-sm font-medium">tiles, several open at once</span>
			<GlassAccordion data-probe="accordion-tiles" variant="tiles" multiple bind:value={tiles} class="max-w-md">
				{#each questions as item (item.value)}
					<GlassAccordionItem value={item.value} data-probe="tile-{item.value}">
						<GlassAccordionTrigger>{item.question}</GlassAccordionTrigger>
						<GlassAccordionContent>{item.answer}</GlassAccordionContent>
					</GlassAccordionItem>
				{/each}
			</GlassAccordion>
			<p class="text-sm font-medium">Open: <span data-probe="tiles-value">{tiles.join(', ') || 'none'}</span></p>
		</div>
	</section>

	<section data-probe="toasts" class="flex flex-col gap-4">
		<h2 class="text-lg font-semibold">GlassToaster</h2>
		<div class="flex max-w-xl flex-wrap gap-3">
			<GlassButton data-probe="toast-plain" label="Plain" onclick={() => toast('Event created', { description: 'Friday, June 12 at 10:00' })} />
			<GlassButton data-probe="toast-success" label="Success" onclick={() => toast.success('Changes saved')} />
			<GlassButton data-probe="toast-info" label="Info" onclick={() => toast.info('A new version is ready', { description: 'Reload the page to use it.' })} />
			<GlassButton data-probe="toast-warning" label="Warning" onclick={() => toast.warning('Storage is almost full')} />
			<GlassButton data-probe="toast-error" label="Error" onclick={() => toast.error('Changes not saved', { description: 'You are offline. Reconnect, then try again.' })} />
			<GlassButton data-probe="toast-loading" label="Loading" onclick={() => toast.loading('Uploading photos…')} />
			<GlassButton data-probe="toast-promise" label="Promise" onclick={send} />
			<GlassButton data-probe="toast-action" label="With an action" onclick={() => toast('Message archived', { action: { label: 'Undo', onAction: () => undone++ } })} />
			<GlassButton data-probe="toast-clear" label="Clear" onclick={() => toast.dismiss()} />
		</div>
		<p class="text-sm font-medium">Undone: <span data-probe="toast-undone">{undone}</span></p>
	</section>

	<section data-probe="sweep-section" class="flex flex-col gap-4">
		<h2 class="text-lg font-semibold">sweepPage</h2>
		<p data-probe="sweep-page" class="text-2xl font-semibold">{turned ? 'Page two' : 'Page one'}</p>
		<div>
			<GlassButton data-probe="sweep" size="lg" label={turned ? 'Play it back' : 'Play'} onclick={(event) => play(event.currentTarget as Element)} />
		</div>
	</section>
</section>

<!-- Once, near the root of an app: `toast()` shows a toast from anywhere. -->
<GlassToaster title="Notifications" />
