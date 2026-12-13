<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import type { Side } from '../types';
	import { MORRIS_COORDS, MORRIS_SYMBOLS, type MorrisMove } from './index';

	let {
		board,
		inHand,
		lastMove = null,
		selected = null,
		targets = [],
		captures = [],
		selectable = [],
		placing = null,
		onPoint
	}: {
		board: string[];
		inHand: [number, number];
		lastMove?: MorrisMove | null;
		selected?: number | null;
		targets?: number[];
		captures?: number[];
		selectable?: number[];
		placing?: Side | null;
		onPoint?: (point: number) => void;
	} = $props();

	const R = 0.3;
	const LINES = [
		[3, 0, 3, 2],
		[3, 4, 3, 6],
		[0, 3, 2, 3],
		[4, 3, 6, 3]
	];
	const HAND_Y: [number, number] = [7.15, -1.15];

	let targetSet = $derived(new Set(targets));
	let captureSet = $derived(new Set(captures));
	let selectableSet = $derived(new Set(selectable));
	let lastSet = $derived(
		new Set(
			lastMove ? [lastMove.from, lastMove.to].filter((p) => p !== null && p !== undefined) : []
		)
	);
	let removedPoint = $derived(lastMove?.remove ?? null);

	let hovered = $state<number | null>(null);

	const handX = (i: number, total: number) => 3 + (i - (total - 1) / 2) * 0.62;
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,32rem)]">
	<svg
		viewBox="-0.8 -1.8 7.6 9.6"
		class="block w-full select-none"
		role="grid"
		aria-label="Nine Men's Morris board"
	>
		<g fill="none" stroke-width="0.05" class="stroke-zinc-600">
			<rect x="0" y="0" width="6" height="6" />
			<rect x="1" y="1" width="4" height="4" />
			<rect x="2" y="2" width="2" height="2" />
			{#each LINES as [x1, y1, x2, y2], i (i)}
				<line {x1} {y1} {x2} {y2} />
			{/each}
		</g>

		{#each [0, 1] as const as side (side)}
			{#each Array.from({ length: inHand[side] }, (_, i) => i) as i (i)}
				<Glyph
					shape={SIDE_SHAPES[side]}
					x={handX(i, inHand[side])}
					y={HAND_Y[side]}
					r={shapeRadius(side, 0.2)}
					class="{SIDE_TEXT[side]} opacity-60"
				/>
			{/each}
		{/each}

		{#each MORRIS_COORDS as [x, y], point (point)}
			{@const side = sideOf(board[point], MORRIS_SYMBOLS)}
			{@const isTarget = targetSet.has(point)}
			{@const isCapture = captureSet.has(point)}
			{@const isPlace = placing !== null && side === null}
			{@const clickable =
				!!onPoint && (isTarget || isCapture || isPlace || selectableSet.has(point))}
			<circle
				cx={x}
				cy={y}
				r="0.45"
				class="fill-transparent outline-none focus-visible:fill-zinc-700/60 {clickable
					? 'cursor-pointer'
					: ''}"
				role="gridcell"
				tabindex={clickable ? 0 : -1}
				aria-label="Point {point + 1}{side === null ? '' : `, player ${side + 1}`}"
				onclick={() => clickable && onPoint?.(point)}
				onkeydown={(e) => clickable && (e.key === 'Enter' || e.key === ' ') && onPoint?.(point)}
				onmouseenter={() => (hovered = point)}
				onmouseleave={() => (hovered = null)}
			/>
			<g class="pointer-events-none">
				{#if lastSet.has(point)}
					<rect
						x={x - 0.42}
						y={y - 0.42}
						width="0.84"
						height="0.84"
						fill="none"
						stroke-width="0.04"
						class="stroke-zinc-500"
					/>
				{/if}
				{#if side !== null}
					{#if point === selected || isCapture}
						<Glyph
							shape={SIDE_SHAPES[side]}
							{x}
							{y}
							r={shapeRadius(side, R)}
							gap={0.08}
							outline={point === selected ? 'solid' : 'dashed'}
							class="text-zinc-200"
						/>
					{/if}
					<Glyph
						shape={SIDE_SHAPES[side]}
						{x}
						{y}
						r={shapeRadius(side, R)}
						class={SIDE_TEXT[side]}
					/>
				{:else if isPlace && placing !== null && hovered === point}
					<Glyph
						shape={SIDE_SHAPES[placing]}
						{x}
						{y}
						r={shapeRadius(placing, R)}
						ghost
						class={SIDE_TEXT[placing]}
					/>
				{:else if isTarget}
					<circle cx={x} cy={y} r="0.12" class="fill-zinc-400" />
				{:else if point === removedPoint}
					<Glyph shape="cross" {x} {y} r={0.14} class="text-zinc-600" />
				{:else}
					<circle cx={x} cy={y} r="0.08" class="fill-zinc-600" />
				{/if}
			</g>
		{/each}
	</svg>
</div>
