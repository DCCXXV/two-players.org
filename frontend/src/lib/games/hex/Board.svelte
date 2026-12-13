<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius, sideOf } from '../players';
	import type { Side } from '../types';
	import { HEX_SIZE, HEX_SYMBOLS } from './index';

	let {
		board,
		winningPath = null,
		turn = null,
		onCell
	}: {
		board: string[][];
		winningPath?: [number, number][] | null;
		turn?: Side | null;
		onCell?: (row: number, col: number) => void;
	} = $props();

	const W = Math.sqrt(3);
	const N = HEX_SIZE;
	const PAD = 1;

	const center = (r: number, c: number) => ({ x: PAD + W * (c + r / 2), y: PAD + 1.5 * r });

	const hexPoints = (r: number, c: number) => {
		const { x, y } = center(r, c);
		return [-90, -30, 30, 90, 150, 210]
			.map((deg) => {
				const a = (deg * Math.PI) / 180;
				return `${(x + Math.cos(a)).toFixed(3)},${(y + Math.sin(a)).toFixed(3)}`;
			})
			.join(' ');
	};

	const join = (points: { x: number; y: number }[]) =>
		points.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`).join(' ');

	const indices = Array.from({ length: N }, (_, i) => i);

	const topEdge = join(
		indices.flatMap((c) => {
			const { x, y } = center(0, c);
			return [
				{ x: x - W / 2, y: y - 0.5 },
				{ x, y: y - 1 },
				...(c === N - 1 ? [{ x: x + W / 2, y: y - 0.5 }] : [])
			];
		})
	);
	const bottomEdge = join(
		indices.flatMap((c) => {
			const { x, y } = center(N - 1, c);
			return [
				...(c === 0 ? [{ x: x - W / 2, y: y + 0.5 }] : []),
				{ x, y: y + 1 },
				{ x: x + W / 2, y: y + 0.5 }
			];
		})
	);
	const leftEdge = join(
		indices.flatMap((r) => {
			const { x, y } = center(r, 0);
			return [
				{ x: x - W / 2, y: y - 0.5 },
				{ x: x - W / 2, y: y + 0.5 }
			];
		})
	);
	const rightEdge = join(
		indices.flatMap((r) => {
			const { x, y } = center(r, N - 1);
			return [
				{ x: x + W / 2, y: y - 0.5 },
				{ x: x + W / 2, y: y + 0.5 }
			];
		})
	);

	const width = PAD * 2 + W * (N - 1) * 1.5;
	const height = PAD * 2 + 1.5 * (N - 1);

	let hovered = $state<[number, number] | null>(null);
	let onPath = $derived(new Set((winningPath ?? []).map(([r, c]) => r * N + c)));

	function activate(r: number, c: number) {
		if (turn !== null && board[r][c] === '') onCell?.(r, c);
	}
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,52rem)]">
	<svg viewBox="0 0 {width} {height}" class="block w-full" role="grid" aria-label="Hex board">
		<polyline points={topEdge} fill="none" stroke-width="0.22" class="stroke-blue-400" />
		<polyline points={bottomEdge} fill="none" stroke-width="0.22" class="stroke-blue-400" />
		<polyline
			points={leftEdge}
			fill="none"
			stroke-width="0.22"
			stroke-linecap="round"
			stroke-dasharray="0.001 0.42"
			class="stroke-red-400"
		/>
		<polyline
			points={rightEdge}
			fill="none"
			stroke-width="0.22"
			stroke-linecap="round"
			stroke-dasharray="0.001 0.42"
			class="stroke-red-400"
		/>

		{#each board as row, r (r)}
			{#each row as value, c (c)}
				{@const side = sideOf(value, HEX_SYMBOLS)}
				{@const { x, y } = center(r, c)}
				{@const playable = turn !== null && value === ''}
				<polygon
					points={hexPoints(r, c)}
					stroke-width="0.05"
					class="stroke-zinc-700 transition-colors outline-none focus-visible:fill-zinc-700 {playable
						? 'cursor-pointer fill-zinc-950 hover:fill-zinc-800'
						: 'fill-zinc-950'}"
					role="gridcell"
					tabindex={playable ? 0 : -1}
					aria-label="Row {r + 1}, column {c + 1}{side === null ? '' : `, player ${side + 1}`}"
					onclick={() => activate(r, c)}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && activate(r, c)}
					onmouseenter={() => (hovered = [r, c])}
					onmouseleave={() => (hovered = null)}
				/>
				{#if side !== null}
					<g class="pointer-events-none">
						{#if onPath.has(r * N + c)}
							<Glyph
								shape={SIDE_SHAPES[side]}
								{x}
								{y}
								r={shapeRadius(side, 0.5)}
								gap={0.13}
								outlineWidth={0.06}
								outline="solid"
								class="text-zinc-200"
							/>
						{/if}
						<Glyph
							shape={SIDE_SHAPES[side]}
							{x}
							{y}
							r={shapeRadius(side, 0.5)}
							class={SIDE_TEXT[side]}
						/>
					</g>
				{:else if playable && turn !== null && hovered?.[0] === r && hovered?.[1] === c}
					<g class="pointer-events-none">
						<Glyph
							shape={SIDE_SHAPES[turn]}
							{x}
							{y}
							r={shapeRadius(turn, 0.5)}
							ghost
							class={SIDE_TEXT[turn]}
						/>
					</g>
				{/if}
			{/each}
		{/each}
	</svg>
</div>
