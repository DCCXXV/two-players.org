<script lang="ts">
	import MoveHint from '../MoveHint.svelte';
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import {
		destinations,
		inMill,
		movable,
		removable,
		shift,
		type MorrisMove,
		type MorrisState
	} from './index';

	let { state: game, side, disabled, onMove }: ViewProps<MorrisState, MorrisMove> = $props();

	let from = $state<number | null>(null);
	let pending = $state<number | null>(null);

	let interactive = $derived(!disabled && side !== null);

	$effect(() => {
		void game;
		void interactive;
		from = null;
		pending = null;
	});

	let placing = $derived(interactive && side !== null && game.inHand[side] > 0);

	let shown = $derived(
		pending !== null && side !== null ? shift(game.board, side, from, pending) : game.board
	);

	let captures = $derived(
		interactive && side !== null && pending !== null ? removable(shown, side) : []
	);

	let selectable = $derived.by(() => {
		if (!interactive || side === null) return [];
		if (pending !== null) return [pending];
		return placing ? [] : movable(game, side);
	});

	let targets = $derived(
		interactive && side !== null && pending === null && !placing && from !== null
			? destinations(game, side, from)
			: []
	);

	function land(to: number) {
		if (side === null) return;
		if (inMill(shift(game.board, side, from, to), to)) {
			pending = to;
			return;
		}
		onMove({ from, to, remove: null });
	}

	function onPoint(point: number) {
		if (!interactive || side === null) return;
		if (pending !== null) {
			if (point === pending) {
				pending = null;
				return;
			}
			if (captures.includes(point)) onMove({ from, to: pending, remove: point });
			return;
		}
		if (placing) {
			if (game.board[point] === '') land(point);
			return;
		}
		if (targets.includes(point)) {
			land(point);
			return;
		}
		if (selectable.includes(point)) from = from === point ? null : point;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape') return;
		if (pending !== null) pending = null;
		else from = null;
	}
</script>

<svelte:window onkeydown={onKeydown} />

<Board
	board={shown}
	inHand={game.inHand}
	lastMove={pending === null ? game.lastMove : null}
	selected={pending ?? from}
	{targets}
	{captures}
	{selectable}
	placing={placing && pending === null ? side : null}
	onPoint={interactive ? onPoint : undefined}
/>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			{#if pending !== null}
				You made a mill. Remove an enemy piece, or click yours to take it back.
			{:else if placing}
				Place a piece on any empty point.
			{:else if from !== null}
				Choose where the piece goes.
			{:else}
				Pick one of your pieces to move.
			{/if}
		{/if}
	</MoveHint>
{/if}
