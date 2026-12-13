<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import { KONANE_SIZE, KONANE_SYMBOLS, type KonaneState, type Square } from './index';

	let {
		board,
		lastMove = null,
		selected = null,
		targets = [],
		hinted = [],
		movable = [],
		onSquare
	}: {
		board: string[][];
		lastMove?: KonaneState['lastMove'];
		selected?: Square | null;
		targets?: Square[];
		hinted?: Square[];
		movable?: Square[];
		onSquare?: (square: Square) => void;
	} = $props();

	const N = KONANE_SIZE;
	const key = (r: number, c: number) => r * N + c;
	const files = 'abcdef';

	let targetSet = $derived(new Set(targets.map(([r, c]) => key(r, c))));
	let hintedSet = $derived(new Set(hinted.map(([r, c]) => key(r, c))));
	let movableSet = $derived(new Set(movable.map(([r, c]) => key(r, c))));
	let lastSet = $derived(
		new Set(
			[lastMove?.remove, lastMove?.from, lastMove?.to]
				.filter((s): s is Square => !!s)
				.map(([r, c]) => key(r, c))
		)
	);
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,34rem)]">
	<svg
		viewBox="-0.5 -0.1 {N + 0.6} {N + 0.6}"
		class="block w-full select-none"
		role="grid"
		aria-label="Konane board"
	>
		{#each board as row, r (r)}
			{#each row as value, c (c)}
				{@const side = sideOf(value, KONANE_SYMBOLS)}
				{@const k = key(r, c)}
				{@const isTarget = targetSet.has(k)}
				{@const isHinted = hintedSet.has(k)}
				{@const isSelected = selected !== null && selected[0] === r && selected[1] === c}
				{@const clickable = !!onSquare && (isTarget || isHinted || movableSet.has(k))}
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
					aria-label="{files[c]}{N - r}{side === null ? '' : `, player ${side + 1}`}"
					onclick={() => clickable && onSquare?.([r, c])}
					onkeydown={(e) => clickable && (e.key === 'Enter' || e.key === ' ') && onSquare?.([r, c])}
				/>
				{#if lastSet.has(k)}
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
				<g class="pointer-events-none">
					{#if side !== null}
						{#if isSelected || isHinted}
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
					{:else if isTarget}
						<circle cx={c + 0.5} cy={r + 0.5} r="0.12" class="fill-zinc-500" />
					{/if}
				</g>
			{/each}
		{/each}
		{#each Array.from({ length: N }, (_, i) => i) as i (i)}
			<text x="-0.25" y={i + 0.58} class="fill-zinc-500 text-[0.3px]" text-anchor="middle"
				>{N - i}</text
			>
			<text x={i + 0.5} y={N + 0.4} class="fill-zinc-500 text-[0.3px]" text-anchor="middle"
				>{files[i]}</text
			>
		{/each}
	</svg>
</div>
