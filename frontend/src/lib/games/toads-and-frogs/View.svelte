<script lang="ts">
	import MoveHint from '../MoveHint.svelte';
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import type { ViewProps } from '../types';
	import {
		TOADS_CELLS,
		TOADS_DIRECTION,
		TOADS_SYMBOLS,
		destination,
		movableCells,
		type ToadsMove,
		type ToadsState
	} from './index';

	let { state: game, side, disabled, onMove }: ViewProps<ToadsState, ToadsMove> = $props();

	let interactive = $derived(!disabled && side !== null);
	let movable = $derived(
		new Set(interactive && side !== null ? movableCells(game.board, side) : [])
	);
	let hovered = $state<number | null>(null);
	let preview = $derived(
		hovered !== null && side !== null && movable.has(hovered)
			? destination(game.board, side, hovered)
			: null
	);

	const R = 0.3;
	const cells = Array.from({ length: TOADS_CELLS }, (_, i) => i);

	function activate(cell: number) {
		if (movable.has(cell)) onMove({ cell });
	}
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,52rem)]">
	<svg
		viewBox="-0.1 -0.55 {TOADS_CELLS + 0.2} 2.1"
		class="block w-full select-none"
		role="grid"
		aria-label="Toads and Frogs board"
	>
		{#each [0, 1] as const as s (s)}
			{@const x = s === 0 ? 0.35 : TOADS_CELLS - 0.35}
			<g class={SIDE_TEXT[s]} opacity="0.7">
				<line
					x1={x}
					y1="-0.3"
					x2={x + TOADS_DIRECTION[s] * 1.1}
					y2="-0.3"
					stroke="currentColor"
					stroke-width="0.04"
				/>
				<polyline
					points="{x + TOADS_DIRECTION[s] * 0.95},-0.42 {x + TOADS_DIRECTION[s] * 1.1},-0.3 {x +
						TOADS_DIRECTION[s] * 0.95},-0.18"
					fill="none"
					stroke="currentColor"
					stroke-width="0.04"
				/>
			</g>
		{/each}

		{#each cells as cell (cell)}
			{@const owner = sideOf(game.board[cell], TOADS_SYMBOLS)}
			{@const clickable = movable.has(cell)}
			<rect
				x={cell + 0.03}
				y="0.03"
				width="0.94"
				height="0.94"
				rx="0.04"
				class="fill-zinc-800 outline-none focus-visible:fill-zinc-600 {clickable
					? 'cursor-pointer hover:fill-zinc-700'
					: ''}"
				role="gridcell"
				tabindex={clickable ? 0 : -1}
				aria-label="Square {cell + 1}{owner === null ? '' : `, player ${owner + 1}`}"
				onclick={() => activate(cell)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && activate(cell)}
				onmouseenter={() => (hovered = cell)}
				onmouseleave={() => (hovered = null)}
			/>
			<g class="pointer-events-none">
				{#if game.lastMove && (game.lastMove.from === cell || game.lastMove.to === cell)}
					<rect
						x={cell + 0.04}
						y="0.04"
						width="0.92"
						height="0.92"
						fill="none"
						stroke-width="0.04"
						class="stroke-zinc-600"
					/>
				{/if}
				{#if owner !== null}
					{#if hovered === cell && clickable}
						<Glyph
							shape={SIDE_SHAPES[owner]}
							x={cell + 0.5}
							y={0.5}
							r={shapeRadius(owner, R)}
							gap={0.08}
							outline="solid"
							class="text-zinc-200"
						/>
					{/if}
					<Glyph
						shape={SIDE_SHAPES[owner]}
						x={cell + 0.5}
						y={0.5}
						r={shapeRadius(owner, R)}
						class={SIDE_TEXT[owner]}
					/>
				{:else if preview === cell && side !== null}
					<Glyph
						shape={SIDE_SHAPES[side]}
						x={cell + 0.5}
						y={0.5}
						r={shapeRadius(side, R)}
						ghost
						class={SIDE_TEXT[side]}
					/>
				{/if}
			</g>
		{/each}
	</svg>
</div>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			Click a piece. It slides forward or jumps one enemy piece.
		{/if}
	</MoveHint>
{/if}
