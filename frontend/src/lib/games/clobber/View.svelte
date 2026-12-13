<script lang="ts">
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import { captures, type ClobberMove, type ClobberState, type Square } from './index';

	let { state: game, side, disabled, onMove }: ViewProps<ClobberState, ClobberMove> = $props();

	let selected = $state<Square | null>(null);
	let interactive = $derived(!disabled && side !== null);

	$effect(() => {
		void game;
		void interactive;
		selected = null;
	});

	let movable = $derived.by((): Square[] => {
		if (!interactive || side === null) return [];
		return game.board.flatMap((row, r) =>
			row
				.map((_, c): Square => [r, c])
				.filter((square) => captures(game.board, side, square).length > 0)
		);
	});

	let targets = $derived(
		interactive && side !== null && selected ? captures(game.board, side, selected) : []
	);

	const same = (a: Square | null, b: Square) => !!a && a[0] === b[0] && a[1] === b[1];

	function onSquare(square: Square) {
		if (selected && targets.some((t) => same(t, square))) {
			onMove({ from: selected, to: square });
			return;
		}
		selected = same(selected, square) ? null : square;
	}
</script>

<Board
	board={game.board}
	lastMove={game.lastMove}
	{selected}
	{targets}
	{movable}
	onSquare={interactive ? onSquare : undefined}
/>
