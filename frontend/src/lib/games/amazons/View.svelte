<script lang="ts">
	import MoveHint from '../MoveHint.svelte';
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import {
		AMAZONS_SYMBOLS,
		queenTargets,
		type AmazonsMove,
		type AmazonsState,
		type Square
	} from './index';

	let { state: game, side, disabled, onMove }: ViewProps<AmazonsState, AmazonsMove> = $props();

	let from = $state<Square | null>(null);
	let to = $state<Square | null>(null);

	let interactive = $derived(!disabled && side !== null);

	$effect(() => {
		void game;
		void interactive;
		from = null;
		to = null;
	});

	let shown = $derived.by(() => {
		if (!from || !to) return game.board;
		const board = game.board.map((r) => [...r]);
		board[to[0]][to[1]] = board[from[0]][from[1]];
		board[from[0]][from[1]] = '';
		return board;
	});

	let targets = $derived.by((): Square[] => {
		if (!interactive || !from) return [];
		if (to) return queenTargets(shown, to);
		return queenTargets(game.board, from);
	});

	const same = (a: Square | null, b: Square) => !!a && a[0] === b[0] && a[1] === b[1];
	const isTarget = (square: Square) => targets.some((t) => same(t, square));

	function onSquare(square: Square) {
		if (!interactive || side === null) return;
		const mine = AMAZONS_SYMBOLS[side];
		if (to && from) {
			if (same(to, square)) {
				to = null;
				return;
			}
			if (isTarget(square)) onMove({ from, to, arrow: square });
			return;
		}
		if (game.board[square[0]][square[1]] === mine) {
			from = same(from, square) ? null : square;
			return;
		}
		if (from && isTarget(square)) to = square;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape') return;
		if (to) to = null;
		else from = null;
	}
</script>

<svelte:window onkeydown={onKeydown} />

<Board
	board={shown}
	lastMove={game.lastMove}
	selected={to ?? from}
	{targets}
	targetKind={to ? 'arrow' : 'move'}
	onSquare={interactive ? onSquare : undefined}
/>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			{#if to}
				Now shoot an arrow. Click the amazon again to take the move back.
			{:else if from}
				Choose where the amazon goes.
			{:else}
				Pick one of your amazons.
			{/if}
		{/if}
	</MoveHint>
{/if}
