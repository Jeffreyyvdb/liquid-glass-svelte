<!--
	Upstream's GlassPopupText: the label of a morphing control, coming back letter by letter the
	moment the surface is back in, with the control's swell. `delay` (seconds) starts it that much
	later. Read aloud as one string. The label is `text`: a snippet cannot be split into letters.
	(Upstream's `spellLabel` wraps the plain text among a control's children in this. Here a control
	takes its plain text as a `label` and renders this for it.)
-->
<script lang="ts">
	type Props = { text: string; delay?: number; class?: string };
	const { text, delay = 0, class: className }: Props = $props();
</script>

<span class={className}
	><span class="sr-only">{text}</span><span aria-hidden="true" style:--glass-at="{delay}s"
		>{#each Array.from(text) as char, i (i)}<span data-glass-char="" style:--glass-c={i}>{char}</span>{/each}</span
	></span
>
