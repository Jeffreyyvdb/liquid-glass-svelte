<!--
	What the up, down and close buttons of a pills accordion step through: upstream's StepsContext
	provider, which is a function child of the accordion in React. Here the accordion's own `children`
	snippet is the one that is handed the open items, so this is what it renders.
-->
<script lang="ts">
	import type { AccordionController, AccordionState } from '@ui-sdk/svelte/accordion';
	import type { Snippet } from 'svelte';
	import { setStepsContext } from './context';
	import type { Entry } from './glass-accordion';

	const {
		state,
		controller,
		entries,
		children
	}: { state: AccordionState; controller: AccordionController; entries: Entry[]; children?: Snippet } = $props();

	/** The item `offset` away from the open one that can open, if there is one. */
	const next = (open: string[], offset: -1 | 1) => {
		let i = entries.findIndex((entry) => open.includes(entry.value));
		if (i === -1) return undefined;
		do {
			i += offset;
		} while (entries[i]?.disabled);
		return entries[i];
	};

	setStepsContext(() => ({
		open: state.value.length > 0,
		next: (offset) => next(state.value, offset),
		// (From what is open as the button is pressed, not as it was last drawn.)
		step: (offset) => {
			const to = next(controller.getValue(), offset);
			if (to) controller.setValue([to.value]);
		},
		close: () => void controller.closeAll()
	}));
</script>

{@render children?.()}
