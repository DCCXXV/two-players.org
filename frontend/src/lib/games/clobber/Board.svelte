<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import {
		CLOBBER_COLS,
		CLOBBER_ROWS,
		CLOBBER_SYMBOLS,
		type ClobberMove,
		type Square
	} from './index';

	let {
		board,
		lastMove = null,
		selected = null,
		targets = [],
		movable = [],
		onSquare
	}: {
		board: string[][];
		lastMove?: ClobberMove | null;
		selected?: Square | null;
		targets?: Square[];
		movable?: Square[];
		onSquare?: (square: Square) => void;
	} = $props();

	const key = (r: number, c: number) => r * CLOBBER_COLS + c;
	const files = 'abcdef';

	let targetSet = $derived(new Set(targets.map(([r, c]) => key(r, c))));
	let movableSet = $derived(new Set(movable.map(([r, c]) => key(r, c))));
	let lastSet = $derived(
		new Set(lastMove ? [lastMove.from, lastMove.to].map(([r, c]) => key(r, c)) : [])
	);
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,34rem)]">
	<svg
		viewBox="-0.5 -0.1 {CLOBBER_COLS + 0.6} {CLOBBER_ROWS + 0.6}"
		class="block w-full select-none"
		role="grid"
		aria-label="Clobber board"
	>
		{#each board as row, r (r)}
			{#each row as value, c (c)}
				{@const side = sideOf(value, CLOBBER_SYMBOLS)}
				{@const isTarget = targetSet.has(key(r, c))}
				{@const isSelected = selected !== null && selected[0] === r && selected[1] === c}
				{@const clickable = !!onSquare && (isTarget || movableSet.has(key(r, c)))}
				<rect
					x={c}
					y={r}
					width="1"
					height="1"
					class="outline-none focus-visible:fill-zinc-600 {(r + c) % 2 === 0
						? 'fill-zinc-800'
						: 'fill-zinc-900'} {clickable ? 'cursor-pointer' : ''}"
					role="gridcell"
					tabindex={clickable ? 0 : -1}
					aria-label="{files[c]}{CLOBBER_ROWS - r}{side === null ? '' : `, player ${side + 1}`}"
					onclick={() => clickable && onSquare?.([r, c])}
					onkeydown={(e) => clickable && (e.key === 'Enter' || e.key === ' ') && onSquare?.([r, c])}
				/>
				{#if lastSet.has(key(r, c))}
					<rect
						x={c + 0.04}
						y={r + 0.04}
						width="0.92"
						height="0.92"
						fill="none"
						stroke-width="0.04"
						class="pointer-events-none stroke-zinc-600"
					/>
				{/if}
				{#if side !== null}
					<g class="pointer-events-none">
						{#if isTarget || isSelected}
							<Glyph
								shape={SIDE_SHAPES[side]}
								x={c + 0.5}
								y={r + 0.5}
								r={shapeRadius(side, 0.3)}
								gap={0.08}
								outline={isSelected ? 'solid' : 'dashed'}
								class="text-zinc-200"
							/>
						{/if}
						<Glyph
							shape={SIDE_SHAPES[side]}
							x={c + 0.5}
							y={r + 0.5}
							r={shapeRadius(side, 0.3)}
							class={SIDE_TEXT[side]}
						/>
					</g>
				{/if}
			{/each}
		{/each}
		{#each Array.from({ length: CLOBBER_ROWS }, (_, i) => i) as i (i)}
			<text x="-0.25" y={i + 0.58} class="fill-zinc-500 text-[0.3px]" text-anchor="middle"
				>{CLOBBER_ROWS - i}</text
			>
		{/each}
		{#each Array.from({ length: CLOBBER_COLS }, (_, i) => i) as i (i)}
			<text
				x={i + 0.5}
				y={CLOBBER_ROWS + 0.4}
				class="fill-zinc-500 text-[0.3px]"
				text-anchor="middle">{files[i]}</text
			>
		{/each}
	</svg>
</div>
