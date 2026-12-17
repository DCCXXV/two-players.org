<script lang="ts">
	import Edge from '../hackenbush/Edge.svelte';
	import { SIDE_FILL, sideOf } from '../players';
	import type { Side, ViewProps } from '../types';
	import {
		BRIDG_IT_SIZE,
		BRIDG_IT_SYMBOLS,
		bridge,
		isSpot,
		type BridgItMove,
		type BridgItState,
		type Spot
	} from './index';

	let { state: game, side, disabled, onMove }: ViewProps<BridgItState, BridgItMove> = $props();

	const N = BRIDG_IT_SIZE;
	const PAD = 0.8;
	const BORDER = 0.6;
	const LAST = N - 1;
	const indices = Array.from({ length: N }, (_, i) => i);
	const all = indices.flatMap((r) => indices.map((c): Spot => [r, c]));
	const spots = all.filter(([r, c]) => isSpot(r, c));
	const dots = all.filter(([r, c]) => r % 2 !== c % 2);
	const ownerOf = (r: number): Side => (r % 2 === 0 ? 0 : 1);

	let interactive = $derived(!disabled && side !== null);
	let hovered = $state<Spot | null>(null);
	let onPath = $derived(new Set((game.winningPath ?? []).map(([r, c]) => r * N + c)));

	const line = (owner: Side, r: number, c: number) => {
		const [[y1, x1], [y2, x2]] = bridge(owner, r, c);
		return { x1, y1, x2, y2 };
	};

	const onWinningPath = (owner: Side, r: number, c: number) =>
		bridge(owner, r, c).every(([y, x]) => onPath.has(y * N + x));

	function activate(row: number, col: number) {
		if (interactive && game.board[row][col] === '') onMove({ row, col });
	}
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,34rem)]">
	<svg
		viewBox="{-PAD} {-PAD} {LAST + PAD * 2} {LAST + PAD * 2}"
		class="block w-full select-none"
		role="grid"
		aria-label="Bridg-It board"
	>
		{#each [-BORDER, LAST + BORDER] as edge (edge)}
			<Edge x1={edge} y1={-BORDER} x2={edge} y2={LAST + BORDER} side={1} width={0.2} />
		{/each}
		{#each [-BORDER, LAST + BORDER] as edge (edge)}
			<Edge x1={-BORDER} y1={edge} x2={LAST + BORDER} y2={edge} side={0} width={0.2} />
		{/each}

		{#each spots as [r, c] (r * N + c)}
			{@const owner = sideOf(game.board[r][c], BRIDG_IT_SYMBOLS)}
			{#if owner !== null}
				{#if onWinningPath(owner, r, c)}
					<line
						{...line(owner, r, c)}
						stroke-width="0.5"
						stroke-linecap="round"
						class="stroke-zinc-600"
					/>
				{:else if game.lastMove?.[0] === r && game.lastMove?.[1] === c}
					<line
						{...line(owner, r, c)}
						stroke-width="0.5"
						stroke-linecap="round"
						class="stroke-zinc-800"
					/>
				{/if}
				<Edge {...line(owner, r, c)} side={owner} width={0.2} />
			{:else if interactive && side !== null && hovered?.[0] === r && hovered?.[1] === c}
				<Edge {...line(side, r, c)} {side} width={0.2} opacity={0.5} />
			{/if}
		{/each}

		{#each dots as [r, c] (r * N + c)}
			{@const owner = ownerOf(r)}
			{#if owner === 0}
				<rect
					x={c - 0.2}
					y={r - 0.2}
					width="0.4"
					height="0.4"
					class="pointer-events-none {SIDE_FILL[0]}"
				/>
			{:else}
				<circle cx={c} cy={r} r="0.23" class="pointer-events-none {SIDE_FILL[1]}" />
			{/if}
		{/each}

		{#each spots as [r, c] (r * N + c)}
			{@const owner = sideOf(game.board[r][c], BRIDG_IT_SYMBOLS)}
			{@const playable = interactive && owner === null}
			<rect
				x={c - 0.7}
				y={r - 0.7}
				width="1.4"
				height="1.4"
				transform="rotate(45 {c} {r})"
				stroke-width="0.04"
				class="fill-transparent stroke-transparent outline-none focus-visible:stroke-zinc-200 {playable
					? 'cursor-pointer'
					: 'pointer-events-none'}"
				role="gridcell"
				tabindex={playable ? 0 : -1}
				aria-label="Row {r}, column {c}{owner === null ? '' : `, player ${owner + 1}`}"
				onclick={() => activate(r, c)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && activate(r, c)}
				onmouseenter={() => (hovered = [r, c])}
				onmouseleave={() => (hovered = null)}
				onfocus={() => (hovered = [r, c])}
				onblur={() => (hovered = null)}
			/>
		{/each}
	</svg>
</div>
