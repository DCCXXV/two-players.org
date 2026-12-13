<script lang="ts">
	import MoveHint from '../MoveHint.svelte';
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import type { ViewProps } from '../types';
	import { CHOMP_COLS, CHOMP_ROWS, canBite, type ChompMove, type ChompState } from './index';

	let { state: game, side, disabled, onMove }: ViewProps<ChompState, ChompMove> = $props();

	let interactive = $derived(!disabled && side !== null);
	let hovered = $state<[number, number] | null>(null);

	const GAP = 0.05;
	const BEVEL = 0.13;

	function bevels(r: number, c: number) {
		const x0 = c + GAP / 2;
		const y0 = r + GAP / 2;
		const x1 = c + 1 - GAP / 2;
		const y1 = r + 1 - GAP / 2;
		const i = BEVEL;
		const pts = (list: number[][]) => list.map(([x, y]) => `${x},${y}`).join(' ');
		return {
			light: [
				pts([
					[x0, y0],
					[x1, y0],
					[x1 - i, y0 + i],
					[x0 + i, y0 + i]
				]),
				pts([
					[x0, y0],
					[x0 + i, y0 + i],
					[x0 + i, y1 - i],
					[x0, y1]
				])
			],
			dark: [
				pts([
					[x0, y1],
					[x0 + i, y1 - i],
					[x1 - i, y1 - i],
					[x1, y1]
				]),
				pts([
					[x1, y0],
					[x1, y1],
					[x1 - i, y1 - i],
					[x1 - i, y0 + i]
				])
			]
		};
	}

	const rows = Array.from({ length: CHOMP_ROWS }, (_, i) => i);
	const cols = Array.from({ length: CHOMP_COLS }, (_, i) => i);

	const bitten = (r: number, c: number) =>
		hovered !== null &&
		canBite(game.widths, hovered[0], hovered[1]) &&
		r >= hovered[0] &&
		c >= hovered[1];

	function activate(r: number, c: number) {
		if (interactive && canBite(game.widths, r, c)) onMove({ row: r, col: c });
	}
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,36rem)]">
	<svg
		viewBox="-0.1 -0.1 {CHOMP_COLS + 0.2} {CHOMP_ROWS + 0.2}"
		class="block w-full select-none"
		role="grid"
		aria-label="Chomp board"
	>
		{#each rows as r (r)}
			{#each cols as c (c)}
				{@const present = c < game.widths[r]}
				{@const poison = r === 0 && c === 0}
				{@const clickable = interactive && present && !poison}
				{#if present}
					{@const bevel = bevels(r, c)}
					<g
						class="pointer-events-none transition-opacity"
						opacity={interactive && bitten(r, c) ? 0.3 : 1}
					>
						{#if poison}
							<rect
								x={c + GAP / 2 + 0.03}
								y={r + GAP / 2 + 0.03}
								width={1 - GAP - 0.06}
								height={1 - GAP - 0.06}
								rx="0.03"
								fill="none"
								stroke-width="0.04"
								stroke-dasharray="0.08 0.06"
								class="stroke-zinc-500"
							/>
							<Glyph shape="cross" x={0.5} y={0.5} r={0.22} class="text-zinc-500" />
						{:else}
							<rect
								x={c + GAP / 2}
								y={r + GAP / 2}
								width={1 - GAP}
								height={1 - GAP}
								rx="0.03"
								class="fill-zinc-700"
							/>
							{#each bevel.light as points, i (i)}
								<polygon {points} class="fill-zinc-600" />
							{/each}
							{#each bevel.dark as points, i (i)}
								<polygon {points} class="fill-zinc-800" />
							{/each}
						{/if}
					</g>
					<rect
						x={c + GAP / 2}
						y={r + GAP / 2}
						width={1 - GAP}
						height={1 - GAP}
						fill="transparent"
						stroke-width="0.04"
						class="stroke-transparent outline-none focus-visible:stroke-zinc-200 {clickable
							? 'cursor-pointer'
							: ''}"
						role="gridcell"
						tabindex={clickable ? 0 : -1}
						aria-label="Row {r + 1}, column {c + 1}{poison ? ', poisoned' : ''}"
						onclick={() => activate(r, c)}
						onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && activate(r, c)}
						onmouseenter={() => (hovered = [r, c])}
						onmouseleave={() => (hovered = null)}
					/>
				{:else}
					<rect
						x={c + GAP / 2 + 0.03}
						y={r + GAP / 2 + 0.03}
						width={1 - GAP - 0.06}
						height={1 - GAP - 0.06}
						rx="0.03"
						fill="none"
						stroke-width="0.02"
						stroke-dasharray="0.06 0.06"
						class="stroke-zinc-700"
					/>
				{/if}
				{#if game.lastMove && game.lastMove[0] === r && game.lastMove[1] === c}
					<rect
						x={c + 0.04}
						y={r + 0.04}
						width="0.92"
						height="0.92"
						fill="none"
						stroke-width="0.04"
						class="pointer-events-none stroke-zinc-500"
					/>
				{/if}
			{/each}
		{/each}
	</svg>
</div>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			Bite a square and everything below and to the right of it. Never the X.
		{/if}
	</MoveHint>
{/if}
