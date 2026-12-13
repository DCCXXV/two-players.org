<script lang="ts">
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import type { GomokuMove, GomokuState } from './index';

	let { state, side, disabled, onMove }: ViewProps<GomokuState, GomokuMove> = $props();

	let interactive = $derived(!disabled && side !== null);
</script>

<Board
	board={state.board}
	lastMove={state.lastMove}
	winningLine={state.winningLine}
	turn={interactive ? side : null}
	onCell={(row, col) => onMove({ row, col })}
/>
