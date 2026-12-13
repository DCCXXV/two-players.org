<script lang="ts">
	import type { Side } from '../types';
	import { CRAM_SIZE, fits, type CramMove } from './index';

	let {
		board,
		turn = null,
		onPlace
	}: {
		board: string[][];
		turn?: Side | null;
		onPlace?: (move: CramMove) => void;
	} = $props();

	const N = CRAM_SIZE;

	let grid: HTMLDivElement;
	let preview = $state<CramMove | null>(null);
	let pinned = $state(false);

	$effect(() => {
		void board;
		void turn;
		preview = null;
		pinned = false;
	});

	function candidate(event: PointerEvent): CramMove | null {
		const rect = grid.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * N;
		const y = ((event.clientY - rect.top) / rect.height) * N;
		const r = Math.floor(y);
		const c = Math.floor(x);
		if (r < 0 || c < 0 || r >= N || c >= N || board[r][c] !== '') return null;
		const dx = x - c - 0.5;
		const dy = y - r - 0.5;
		const horizontal: CramMove[] = [
			{ row: r, col: dx >= 0 ? c : c - 1, orientation: 'h' },
			{ row: r, col: dx >= 0 ? c - 1 : c, orientation: 'h' }
		];
		const vertical: CramMove[] = [
			{ row: dy >= 0 ? r : r - 1, col: c, orientation: 'v' },
			{ row: dy >= 0 ? r - 1 : r, col: c, orientation: 'v' }
		];
		const order =
			Math.abs(dx) >= Math.abs(dy) ? [...horizontal, ...vertical] : [...vertical, ...horizontal];
		return order.find((move) => fits(board, move)) ?? null;
	}

	const same = (a: CramMove | null, b: CramMove | null) =>
		!!a && !!b && a.row === b.row && a.col === b.col && a.orientation === b.orientation;

	function inPreview(r: number, c: number) {
		if (!preview) return false;
		if (preview.orientation === 'h')
			return r === preview.row && (c === preview.col || c === preview.col + 1);
		return c === preview.col && (r === preview.row || r === preview.row + 1);
	}

	function onPointerMove(event: PointerEvent) {
		if (turn === null || event.pointerType !== 'mouse') return;
		preview = candidate(event);
	}

	function onPointerUp(event: PointerEvent) {
		if (turn === null) return;
		const move = candidate(event);
		if (event.pointerType === 'mouse') {
			if (move) onPlace?.(move);
			return;
		}
		if (pinned && same(move, preview)) {
			onPlace?.(move!);
			return;
		}
		preview = move;
		pinned = !!move;
	}

	function cellClass(value: string, r: number, c: number) {
		if (value === 'P1') return 'bg-blue-400 border-zinc-950';
		if (value === 'P2') return 'bg-red-400 border-zinc-950';
		if (inPreview(r, c)) return 'bg-green-400/10';
		return turn === null ? 'bg-zinc-950 opacity-50' : 'bg-zinc-950';
	}
</script>

<div
	bind:this={grid}
	class="mx-auto grid w-full max-w-[min(100vw-2rem,40rem)] touch-manipulation grid-cols-7 gap-0 select-none {turn !==
	null
		? 'cursor-pointer'
		: 'cursor-not-allowed'}"
	role="grid"
	aria-label="Cram board"
	tabindex="-1"
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
	onpointerleave={() => !pinned && (preview = null)}
>
	{#each board as row, r (r)}
		{#each row as value, c (c)}
			<div
				role="gridcell"
				aria-label="Row {r + 1}, column {c + 1}{value ? `, ${value}` : ''}"
				class="flex aspect-square w-full items-center justify-center border border-zinc-700 text-2xl font-bold text-zinc-950 transition-colors sm:border-2 sm:text-3xl {cellClass(
					value,
					r,
					c
				)}"
			>
				{value}
			</div>
		{/each}
	{/each}
</div>
