<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import type { Side } from '../types';
	import { COLORING_COLS, COLORING_ROWS, COLORING_SYMBOLS, legal } from './index';

	let {
		board,
		avoidOwn,
		turn = null,
		onCell
	}: {
		board: string[][];
		avoidOwn: boolean;
		turn?: Side | null;
		onCell?: (row: number, col: number) => void;
	} = $props();

	const PAD = 0.6;
	const ROWS = Array.from({ length: COLORING_ROWS }, (_, i) => i);
	const COLS = Array.from({ length: COLORING_COLS }, (_, i) => i);

	let hovered = $state<number | null>(null);
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,34rem)]">
	<svg
		viewBox="{-PAD} {-PAD} {COLORING_COLS - 1 + PAD * 2} {COLORING_ROWS - 1 + PAD * 2}"
		class="block w-full select-none"
		role="grid"
		aria-label="{avoidOwn ? 'Col' : 'Snort'} board"
	>
		{#each ROWS as r (r)}
			<line
				x1="0"
				y1={r}
				x2={COLORING_COLS - 1}
				y2={r}
				stroke-width="0.05"
				class="stroke-zinc-700"
			/>
		{/each}
		{#each COLS as c (c)}
			<line
				x1={c}
				y1="0"
				x2={c}
				y2={COLORING_ROWS - 1}
				stroke-width="0.05"
				class="stroke-zinc-700"
			/>
		{/each}

		{#each ROWS as r (r)}
			{#each COLS as c (c)}
				{@const side = sideOf(board[r][c], COLORING_SYMBOLS)}
				{@const allowed = turn !== null && legal(board, turn, r, c, avoidOwn)}
				{@const id = r * COLORING_COLS + c}
				<rect
					x={c - 0.5}
					y={r - 0.5}
					width="1"
					height="1"
					class="fill-transparent outline-none focus-visible:fill-zinc-700/50 {allowed
						? 'cursor-pointer'
						: ''}"
					role="gridcell"
					tabindex={allowed ? 0 : -1}
					aria-label="Row {r + 1}, column {c + 1}{side === null
						? allowed
							? ''
							: turn !== null
								? ', not allowed'
								: ''
						: `, player ${side + 1}`}"
					onclick={() => allowed && onCell?.(r, c)}
					onkeydown={(e) => allowed && (e.key === 'Enter' || e.key === ' ') && onCell?.(r, c)}
					onmouseenter={() => (hovered = id)}
					onmouseleave={() => (hovered = null)}
				/>
				<g class="pointer-events-none">
					{#if side !== null}
						<rect x={c - 0.3} y={r - 0.3} width="0.6" height="0.6" class="fill-zinc-900" />
						<Glyph
							shape={SIDE_SHAPES[side]}
							x={c}
							y={r}
							r={shapeRadius(side, 0.28)}
							class={SIDE_TEXT[side]}
						/>
					{:else if allowed && hovered === id && turn !== null}
						<Glyph
							shape={SIDE_SHAPES[turn]}
							x={c}
							y={r}
							r={shapeRadius(turn, 0.28)}
							ghost
							class={SIDE_TEXT[turn]}
						/>
					{:else if turn !== null && !allowed}
						<rect x={c - 0.15} y={r - 0.15} width="0.3" height="0.3" class="fill-zinc-900" />
						<Glyph shape="cross" x={c} y={r} r={0.1} class="text-zinc-600" />
					{:else}
						<circle
							cx={c}
							cy={r}
							r={allowed ? 0.11 : 0.09}
							class={allowed ? 'fill-zinc-400' : 'fill-zinc-600'}
						/>
					{/if}
				</g>
			{/each}
		{/each}
	</svg>
</div>
