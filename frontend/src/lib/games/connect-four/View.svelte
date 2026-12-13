<script lang="ts">
	import Board from '$lib/components/connectfour/Board.svelte';
	import type { ViewProps } from '../types';
	import type { ConnectFourMove, ConnectFourState } from './index';

	let { state, disabled, onMove }: ViewProps<ConnectFourState, ConnectFourMove> = $props();
</script>

<Board
	board={state.board}
	winningCells={state.winningCells}
	{disabled}
	onMove={(column: number) => onMove({ column })}
/>
