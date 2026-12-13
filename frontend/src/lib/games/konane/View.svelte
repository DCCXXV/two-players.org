<script lang="ts">
	import MoveHint from '../MoveHint.svelte';
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import { landings, removals, type KonaneMove, type KonaneState, type Square } from './index';

	let { state: game, side, disabled, onMove }: ViewProps<KonaneState, KonaneMove> = $props();

	let selected = $state<Square | null>(null);
	let interactive = $derived(!disabled && side !== null);
	let opening = $derived(game.removed < 2);

	$effect(() => {
		void game;
		void interactive;
		selected = null;
	});

	let removable = $derived(interactive && side !== null && opening ? removals(game, side) : []);

	let movable = $derived.by((): Square[] => {
		if (!interactive || side === null || opening) return [];
		return game.board.flatMap((row, r) =>
			row
				.map((_, c): Square => [r, c])
				.filter((square) => landings(game.board, side, square).length > 0)
		);
	});

	let targets = $derived(
		interactive && side !== null && selected ? landings(game.board, side, selected) : []
	);

	const same = (a: Square | null, b: Square) => !!a && a[0] === b[0] && a[1] === b[1];

	function onSquare(square: Square) {
		if (opening) {
			if (removable.some((s) => same(s, square))) onMove({ remove: square });
			return;
		}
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
	hinted={opening ? removable : selected ? [] : movable}
	{movable}
	onSquare={interactive ? onSquare : undefined}
/>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			{#if game.removed === 0}
				Remove one of your stones from the centre or a corner.
			{:else if opening}
				Remove one of your stones next to the empty square.
			{:else if selected}
				Choose where it lands.
			{:else}
				Pick an outlined stone. Those are the ones that can jump.
			{/if}
		{/if}
	</MoveHint>
{/if}
