<script lang="ts">
	import Board from '$lib/components/tictactoe/Board.svelte';
	import type { ViewProps } from '../types';
	import type { TicTacToeMove, TicTacToeState } from './index';

	let { state, disabled, onMove }: ViewProps<TicTacToeState, TicTacToeMove> = $props();
</script>

<Board board={state.board} {disabled} onMove={(cellIndex: number) => onMove({ cellIndex })} />
