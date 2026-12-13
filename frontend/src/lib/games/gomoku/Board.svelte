<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import type { Side } from '../types';
	import { GOMOKU_SIZE, GOMOKU_SYMBOLS, type Point } from './index';

	let {
		board,
		lastMove = null,
		winningLine = null,
		turn = null,
		onCell
	}: {
		board: string[][];
		lastMove?: Point | null;
		winningLine?: Point[] | null;
		turn?: Side | null;
		onCell?: (row: number, col: number) => void;
	} = $props();

	const N = GOMOKU_SIZE;
	const PAD = 0.7;
	const R = 0.36;
	const indices = Array.from({ length: N }, (_, i) => i);
	const STARS = [3, 7, 11].flatMap((r) => [3, 7, 11].map((c) => [r, c]));

	let hovered = $state<Point | null>(null);
	let onLine = $derived(new Set((winningLine ?? []).map(([r, c]) => r * N + c)));

	function activate(r: number, c: number) {
		if (turn !== null && board[r][c] === '') onCell?.(r, c);
	}
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,40rem)]">
	<svg
		viewBox="{-PAD} {-PAD} {N - 1 + PAD * 2} {N - 1 + PAD * 2}"
		class="block w-full select-none"
		role="grid"
		aria-label="Gomoku board"
	>
		<rect
			x={-PAD}
			y={-PAD}
			width={N - 1 + PAD * 2}
			height={N - 1 + PAD * 2}
			class="fill-zinc-900"
		/>
		{#each indices as i (i)}
			<line x1="0" y1={i} x2={N - 1} y2={i} stroke-width="0.04" class="stroke-zinc-700" />
			<line x1={i} y1="0" x2={i} y2={N - 1} stroke-width="0.04" class="stroke-zinc-700" />
		{/each}
		{#each STARS as [r, c] (r * N + c)}
			<circle cx={c} cy={r} r="0.09" class="fill-zinc-600" />
		{/each}

		{#each board as row, r (r)}
			{#each row as value, c (c)}
				{@const side = sideOf(value, GOMOKU_SYMBOLS)}
				{@const playable = turn !== null && value === ''}
				<rect
					x={c - 0.5}
					y={r - 0.5}
					width="1"
					height="1"
					class="fill-transparent outline-none focus-visible:fill-zinc-700/60 {playable
						? 'cursor-pointer'
						: ''}"
					role="gridcell"
					tabindex={playable ? 0 : -1}
					aria-label="Row {r + 1}, column {c + 1}{side === null ? '' : `, player ${side + 1}`}"
					onclick={() => activate(r, c)}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && activate(r, c)}
					onmouseenter={() => (hovered = [r, c])}
					onmouseleave={() => (hovered = null)}
				/>
				{#if lastMove && lastMove[0] === r && lastMove[1] === c}
					<rect
						x={c - 0.46}
						y={r - 0.46}
						width="0.92"
						height="0.92"
						fill="none"
						stroke-width="0.04"
						class="pointer-events-none stroke-zinc-500"
					/>
				{/if}
				{#if side !== null}
					<g class="pointer-events-none">
						{#if onLine.has(r * N + c)}
							<Glyph
								shape={SIDE_SHAPES[side]}
								x={c}
								y={r}
								r={shapeRadius(side, R)}
								gap={0.09}
								outlineWidth={0.045}
								outline="solid"
								class="text-zinc-200"
							/>
						{/if}
						<Glyph
							shape={SIDE_SHAPES[side]}
							x={c}
							y={r}
							r={shapeRadius(side, R)}
							class={SIDE_TEXT[side]}
						/>
					</g>
				{:else if playable && turn !== null && hovered?.[0] === r && hovered?.[1] === c}
					<g class="pointer-events-none">
						<Glyph
							shape={SIDE_SHAPES[turn]}
							x={c}
							y={r}
							r={shapeRadius(turn, R)}
							ghost
							class={SIDE_TEXT[turn]}
						/>
					</g>
				{/if}
			{/each}
		{/each}
	</svg>
</div>
