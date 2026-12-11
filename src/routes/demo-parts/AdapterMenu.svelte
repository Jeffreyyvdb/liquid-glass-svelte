<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import { GlassPopupSurface, glassMenuAnchor, glassMenuContent, glassQueue, provideGlassMenu } from '#lib';

	let { onpick }: { onpick: (item: string) => void } = $props();
	const menu = provideGlassMenu();
	const items = ['Rename', 'Duplicate', 'Archive'];
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger data-probe="adapter-menu-trigger" class="rounded-full bg-white/80 px-4 py-2 text-sm shadow" {@attach glassMenuAnchor(menu)}>Actions</DropdownMenu.Trigger>
	<DropdownMenu.Portal>
		<DropdownMenu.Content sideOffset={12} align="start">
			{#snippet child({ props, wrapperProps })}
				<div {...wrapperProps}>
					<div
						{...props}
						data-probe="adapter-menu"
						data-glass-popup={menu.on ? '' : undefined}
						data-glass-skip={menu.on ? '' : undefined}
						data-open={menu.on && props['data-state'] === 'open' ? '' : undefined}
						data-closed={menu.on && props['data-state'] === 'closed' ? '' : undefined}
						class="relative z-50 flex min-w-44 flex-col rounded-3xl bg-white p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white"
						{@attach menu.on ? glassMenuContent(menu) : undefined}
					>
						{#if menu.on}<GlassPopupSurface popup={menu.popup} />{/if}
						<div data-glass-list="" class="flex flex-col" {@attach glassQueue}>
							{#each items as item (item)}
								<DropdownMenu.Item class="rounded-2xl px-3 py-2 outline-none data-highlighted:bg-black/5" onSelect={() => onpick(item)}>{item}</DropdownMenu.Item>
							{/each}
							<DropdownMenu.Separator class="my-1 h-px bg-black/10" />
							<DropdownMenu.CheckboxItem class="rounded-2xl px-3 py-2 outline-none">Pinned</DropdownMenu.CheckboxItem>
						</div>
					</div>
				</div>
			{/snippet}
		</DropdownMenu.Content>
	</DropdownMenu.Portal>
</DropdownMenu.Root>
