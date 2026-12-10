<!-- The icon of the toast's type: only the one that matches `data-type` shows. A plain toast has none. -->
<script lang="ts">
	const show = 'hidden size-5 shrink-0';
	const stroke = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': true } as const;
</script>

<svg {...stroke} class="{show} group-data-[type=success]/toast:block">
	<circle cx="12" cy="12" r="9" opacity="0.35" />
	<path data-glass-draw="" d="M8 12.5l2.75 2.75L16 9.5" />
</svg>
<svg {...stroke} class="{show} group-data-[type=info]/toast:block">
	<circle cx="12" cy="12" r="9" opacity="0.35" />
	<path d="M12 11v5.5M12 7.75v.01" />
</svg>
<svg {...stroke} class="{show} group-data-[type=warning]/toast:block">
	<path d="M12 4.5l8.5 14.5h-17z" opacity="0.35" />
	<path d="M12 10.5v3.75M12 16.9v.01" />
</svg>
<svg {...stroke} class="{show} group-data-[type=error]/toast:block">
	<circle cx="12" cy="12" r="9" opacity="0.35" />
	<path d="M9 9l6 6M15 9l-6 6" />
</svg>
<svg {...stroke} data-glass-spin="" class="{show} group-data-[type=loading]/toast:block">
	<circle cx="12" cy="12" r="9" opacity="0.2" />
	<path d="M21 12a9 9 0 0 0-9-9" />
</svg>
