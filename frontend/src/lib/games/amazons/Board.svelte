<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import { AMAZONS_SIZE, AMAZONS_SYMBOLS, ARROW, type AmazonsMove, type Square } from './index';

	let {
		board,
		lastMove = null,
		selected = null,
		targets = [],
		targetKind = 'move',
		onSquare
	}: {
		board: string[][];
		lastMove?: AmazonsMove | null;
		selected?: Square | null;
		targets?: Square[];
		targetKind?: 'move' | 'arrow';
		onSquare?: (square: Square) => void;
	} = $props();

	const N = AMAZONS_SIZE;
	const key = (r: number, c: number) => r * N + c;

	let targetSet = $derived(new Set(targets.map(([r, c]) => key(r, c))));
	let lastSet = $derived(
		new Set(lastMove ? [lastMove.from, lastMove.to].map(([r, c]) => key(r, c)) : [])
	);
	const files = 'abcdefghij';
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,36rem)]">
	<svg
		viewBox="-0.5 -0.1 {N + 0.6} {N + 0.6}"
		class="block w-full select-none"
		role="grid"
		aria-label="Amazons board"
	>
		{#each board as row, r (r)}
			{#each row as value, c (c)}
				{@const side = sideOf(value, AMAZONS_SYMBOLS)}
				{@const isTarget = targetSet.has(key(r, c))}
				{@const isSelected = selected !== null && selected[0] === r && selected[1] === c}
				{@const clickable = !!onSquare && (isTarget || side !== null)}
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
					aria-label="{files[c]}{N - r}{value === ARROW
						? ', burned'
						: side === null
							? ''
							: `, player ${side + 1}`}"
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
				<g class="pointer-events-none">
					{#if value === ARROW}
						<rect x={c} y={r} width="1" height="1" class="fill-zinc-950" />
						<Glyph shape="cross" x={c + 0.5} y={r + 0.5} r={0.3} class="text-zinc-500" />
					{:else if side !== null}
						{#if isSelected}
							<Glyph
								shape={SIDE_SHAPES[side]}
								x={c + 0.5}
								y={r + 0.5}
								r={shapeRadius(side, 0.32)}
								gap={0.08}
								outline="solid"
								class="text-zinc-200"
							/>
						{/if}
						<Glyph
							shape={SIDE_SHAPES[side]}
							x={c + 0.5}
							y={r + 0.5}
							r={shapeRadius(side, 0.32)}
							class={SIDE_TEXT[side]}
						/>
					{:else if isTarget}
						{#if targetKind === 'move'}
							<circle cx={c + 0.5} cy={r + 0.5} r="0.12" class="fill-zinc-500" />
						{:else}
							<circle
								cx={c + 0.5}
								cy={r + 0.5}
								r="0.13"
								fill="none"
								stroke-width="0.05"
								class="stroke-zinc-400"
							/>
						{/if}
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
