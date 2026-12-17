<script lang="ts">
	import MoveHint from '../MoveHint.svelte';
	import type { ViewProps } from '../types';
	import type { KaylesMove, KaylesState } from './index';

	let { state: game, side, disabled, onMove }: ViewProps<KaylesState, KaylesMove> = $props();

	let interactive = $derived(!disabled && side !== null);
	let selected = $state<number[]>([]);

	$effect(() => {
		void game;
		void interactive;
		selected = [];
	});

	const PIN =
		'M0.5 0.1 C0.68 0.1 0.72 0.28 0.66 0.42 C0.6 0.56 0.6 0.66 0.7 0.86 C0.86 1.2 0.84 1.6 0.72 1.9 L0.28 1.9 C0.16 1.6 0.14 1.2 0.3 0.86 C0.4 0.66 0.4 0.56 0.34 0.42 C0.28 0.28 0.32 0.1 0.5 0.1 Z';

	function toggle(pin: number) {
		if (!interactive || !game.pins[pin]) return;
		if (selected.includes(pin)) selected = selected.filter((p) => p !== pin);
		else if (selected.length === 1 && Math.abs(selected[0] - pin) === 1)
			selected = [...selected, pin].sort((a, b) => a - b);
		else selected = [pin];
	}

	function knock() {
		if (interactive && selected.length > 0) onMove({ pin: selected[0], count: selected.length });
	}
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,40rem)]">
	<svg
		viewBox="-0.1 -0.1 {game.pins.length + 0.2} 2.5"
		class="block w-full select-none"
		role="group"
		aria-label="Row of pins"
	>
		<line
			x1="0"
			y1="1.96"
			x2={game.pins.length}
			y2="1.96"
			stroke-width="0.05"
			class="stroke-zinc-600"
		/>
		{#each game.pins as up, i (i)}
			{@const chosen = selected.includes(i)}
			{@const last = game.lastMove?.includes(i) ?? false}
			<g transform="translate({i} 0)">
				{#if up}
					<path
						d={PIN}
						stroke-width="0.05"
						class="pointer-events-none transition-colors {chosen
							? 'fill-zinc-400 stroke-zinc-200'
							: 'fill-zinc-700 stroke-zinc-600'}"
					/>
					<path
						d="M0.375 0.5 L0.625 0.5 M0.385 0.6 L0.615 0.6"
						stroke-width="0.05"
						class="pointer-events-none stroke-zinc-500"
					/>
				{:else}
					<path
						d={PIN}
						fill="none"
						stroke-width="0.03"
						stroke-dasharray="0.08 0.08"
						class={last ? 'stroke-zinc-400' : 'stroke-zinc-700'}
					/>
				{/if}
				<text
					x="0.5"
					y="2.3"
					class="pointer-events-none text-[0.26px] {up ? 'fill-zinc-500' : 'fill-zinc-700'}"
					text-anchor="middle">{i + 1}</text
				>
				{#if up}
					<rect
						width="1"
						height="2.35"
						fill="transparent"
						stroke-width="0.04"
						class="stroke-transparent outline-none focus-visible:stroke-zinc-200 {interactive
							? 'cursor-pointer'
							: ''}"
						role="checkbox"
						aria-checked={chosen}
						tabindex={interactive ? 0 : -1}
						aria-label="Pin {i + 1}"
						onclick={() => toggle(i)}
						onkeydown={(e) => {
							if (e.key !== 'Enter' && e.key !== ' ') return;
							e.preventDefault();
							toggle(i);
						}}
					/>
				{/if}
			</g>
		{/each}
	</svg>
</div>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			{#if selected.length === 1}
				Add the pin next to it or knock down just this one.
			{:else if selected.length === 0}
				Pick one pin or two that stand side by side.
			{/if}
		{/if}
	</MoveHint>
	<div class="mt-2 flex justify-center">
		<button
			type="button"
			class="cursor-pointer border-1 border-zinc-700 bg-zinc-800 px-4 py-1.5 text-sm text-zinc-200 hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-zinc-700"
			disabled={!interactive || selected.length === 0}
			onclick={knock}>Knock down</button
		>
	</div>
{/if}
