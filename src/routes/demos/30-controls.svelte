<script lang="ts">
	import { Checkbox, Icon, RangeSlider, Switch, iconNames } from '#lib';

	let brightness = $state(40);
	let notifications = $state(true);
	let remember = $state(true);
	let heard = $state('nothing yet');
	let submitted = $state('');
</script>

<section data-probe="controls" class="flex flex-col gap-8 pb-32">
	<h2 class="text-lg font-semibold">RangeSlider, Switch, Checkbox, Icon</h2>
	<p class="max-w-2xl text-sm text-neutral-700">
		These controls draw themselves on a canvas of their own, through a second WebGL2 context shared by all of them. Their behaviour (keys, labels, forms) is UI SDK's. Without WebGL2 they stay in place and
		work, but draw nothing.
	</p>
	<div data-probe="icons" class="flex flex-wrap items-center gap-4 text-neutral-900">
		{#each iconNames as name (name)}
			<Icon {name} size={22} />
		{/each}
	</div>

	<div class="grid gap-x-12 gap-y-10 md:grid-cols-2">
		<div data-probe="sliders" class="flex flex-col gap-4">
			<h3 class="text-sm font-semibold">RangeSlider</h3>
			<div data-probe="slider">
				<RangeSlider label="Brightness" bind:value={brightness} onChange={(next) => (heard = `Brightness ${next}`)} startIcon="moon" endIcon="sun" />
			</div>
			<p class="flex items-center gap-3 text-sm">
				Bound value: <span data-probe="slider-bound">{brightness}</span>
				<button type="button" data-probe="slider-set" class="rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white" onclick={() => (brightness = 90)}>Set to 90</button>
			</p>
			<p class="text-sm">Heard: <span data-probe="slider-heard">{heard}</span></p>
			<div data-probe="slider-sm"><RangeSlider size="sm" label="Size sm" value={25} color="#34c759" /></div>
			<div data-probe="slider-lg"><RangeSlider size="lg" label="Size lg" value={60} color="#ff2d55" /></div>
			<div data-probe="slider-xl"><RangeSlider size="xl" label="Size xl" value={80} color="#ff9500" /></div>
			<div data-probe="slider-range">
				<RangeSlider label="Clear glass at rest, 100 to 200 by 10" min={100} max={200} step={10} value={150} restFrost={0} lensScale={0.8} />
			</div>
		</div>

		<div class="flex flex-col gap-6">
			<div data-probe="switches" class="flex flex-col gap-6">
				<h3 class="text-sm font-semibold">Switch</h3>
				<div data-probe="switch">
					<Switch label="Notifications" description="Banners and sounds" bind:checked={notifications} />
				</div>
				<p class="flex items-center gap-3 text-sm">
					Bound state: <span data-probe="switch-bound">{notifications ? 'on' : 'off'}</span>
					<button type="button" data-probe="switch-set" class="rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white" onclick={() => (notifications = !notifications)}>Flip from outside</button>
				</p>
				<div data-probe="switch-left"><Switch label="Large, label on the left" size="lg" labelSide="left" checked /></div>
				<div data-probe="switch-green"><Switch label="Green" size="sm" color="#34c759" checked /></div>
				<div data-probe="switch-disabled"><Switch label="Disabled" disabled checked /></div>
			</div>

			<div data-probe="checkboxes" class="flex flex-col gap-6">
				<h3 class="text-sm font-semibold">Checkbox</h3>
				<div data-probe="checkbox">
					<Checkbox label="Remember this device" description="Skip the code next time" bind:checked={remember} />
				</div>
				<p class="text-sm">Bound state: <span data-probe="checkbox-bound">{remember ? 'checked' : 'unchecked'}</span></p>
				<div data-probe="checkbox-circle"><Checkbox label="Large circle" shape="circle" size="lg" checked={false} /></div>
				<div data-probe="checkbox-orange"><Checkbox label="Small, orange" size="sm" color="#ff9500" /></div>
				<div data-probe="checkbox-disabled"><Checkbox label="Disabled" disabled /></div>
			</div>
		</div>
	</div>

	<div data-probe="controls-dark" class="rounded-3xl bg-neutral-900 p-6">
		<form
			data-probe="controls-form"
			class="flex flex-wrap items-center gap-8"
			onsubmit={(event) => {
				event.preventDefault();
				submitted = [...new FormData(event.currentTarget)].map(([name, value]) => `${name}=${value}`).join('&');
			}}
		>
			<RangeSlider theme="dark" label="Level" name="level" value={70} startIcon="volume" />
			<Switch theme="dark" label="Wi-Fi" name="wifi" checked />
			<Checkbox theme="dark" label="Agree" name="agree" checked={false} />
			<button type="submit" data-probe="controls-submit" class="rounded-full bg-white px-5 py-2 text-sm font-semibold text-neutral-900">Submit</button>
			<span class="text-sm text-white">Submitted: <span data-probe="controls-submitted">{submitted}</span></span>
		</form>
	</div>
</section>
