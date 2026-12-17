<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import Edge from '../hackenbush/Edge.svelte';
	import MoveHint from '../MoveHint.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import type { ViewProps } from '../types';
	import {
		DODGEM_SIZE,
		DODGEM_SYMBOLS,
		STEPS,
		directions,
		type DodgemMove,
		type DodgemState
	} from './index';

	let { state: game, side, disabled, onMove }: ViewProps<DodgemState, DodgemMove> = $props();

	const N = DODGEM_SIZE;
	let interactive = $derived(!disabled && side !== null);
	let selected = $state<[number, number] | null>(null);

	$effect(() => {
		void game;
		void interactive;
		selected = null;
	});

	let targets = $derived.by(() => {
		if (!interactive || side === null || !selected) return [];
		const [row, col] = selected;
		return directions(game.board, side, row, col).map((direction) => ({
			direction,
			r: Math.max(row + STEPS[direction][0], -0.8),
			c: Math.min(col + STEPS[direction][1], N - 0.2)
		}));
	});

	let lastCells = $derived.by(() => {
		if (!game.lastMove) return [];
		const { row, col, direction } = game.lastMove;
		const [dr, dc] = STEPS[direction];
		return [
			[row, col],
			[row + dr, col + dc]
		].filter(([r, c]) => r >= 0 && c < N);
	});

	const isSelected = (r: number, c: number) => selected?.[0] === r && selected?.[1] === c;

	function pick(r: number, c: number) {
		selected = isSelected(r, c) ? null : [r, c];
	}

	function go(target: (typeof targets)[number]) {
		if (selected) onMove({ row: selected[0], col: selected[1], direction: target.direction });
	}

	const press = (action: () => void) => (e: KeyboardEvent) => {
		if (e.key === 'Enter' || e.key === ' ') action();
	};
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,28rem)]">
	<svg
		viewBox="-0.6 -0.6 {N + 1.2} {N + 1.2}"
		class="block w-full select-none"
		role="grid"
		aria-label="Dodgem board"
	>
		{#each game.board as row, r (r)}
			{#each row as value, c (c)}
				{@const owner = sideOf(value, DODGEM_SYMBOLS)}
				{@const movable =
					interactive && side !== null && directions(game.board, side, r, c).length > 0}
				<rect
					x={c}
					y={r}
					width="1"
					height="1"
					class="outline-none focus-visible:fill-zinc-600 {(r + c) % 2 === 0
						? 'fill-zinc-800'
						: 'fill-zinc-950'} {movable ? 'cursor-pointer' : ''}"
					role="gridcell"
					tabindex={movable ? 0 : -1}
					aria-label="Row {r + 1}, column {c + 1}{owner === null ? '' : `, player ${owner + 1}`}"
					onclick={() => movable && pick(r, c)}
					onkeydown={press(() => movable && pick(r, c))}
				/>
				{#if owner !== null}
					<g class="pointer-events-none">
						{#if isSelected(r, c)}
							<Glyph
								shape={SIDE_SHAPES[owner]}
								x={c + 0.5}
								y={r + 0.5}
								r={shapeRadius(owner, 0.3)}
								gap={0.07}
								outline="solid"
								class="text-zinc-200"
							/>
						{/if}
						<Glyph
							shape={SIDE_SHAPES[owner]}
							x={c + 0.5}
							y={r + 0.5}
							r={shapeRadius(owner, 0.3)}
							class={SIDE_TEXT[owner]}
						/>
					</g>
				{/if}
			{/each}
		{/each}

		<Edge x1={N + 0.08} y1={0.1} x2={N + 0.08} y2={N - 0.1} side={0} width={0.08} />
		<Edge x1={0.1} y1={-0.08} x2={N - 0.1} y2={-0.08} side={1} width={0.08} />

		{#each lastCells as [r, c] (r * N + c)}
			<rect
				x={c + 0.04}
				y={r + 0.04}
				width="0.92"
				height="0.92"
				fill="none"
				stroke-width="0.03"
				class="pointer-events-none stroke-zinc-600"
			/>
		{/each}

		{#each targets as target (target.direction)}
			<circle
				cx={target.c + 0.5}
				cy={target.r + 0.5}
				r="0.1"
				class="pointer-events-none fill-zinc-500"
			/>
			<rect
				x={target.c}
				y={target.r}
				width="1"
				height="1"
				fill="transparent"
				stroke-width="0.04"
				class="cursor-pointer stroke-transparent outline-none focus-visible:stroke-zinc-200"
				role="button"
				tabindex="0"
				aria-label="Move {target.direction}"
				onclick={() => go(target)}
				onkeydown={press(() => go(target))}
			/>
		{/each}
	</svg>
</div>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			{#if selected}
				Choose where it goes.
			{:else if side === 0}
				Pick a car. Yours leave on the right.
			{:else}
				Pick a car. Yours leave at the top.
			{/if}
		{/if}
	</MoveHint>
{/if}
