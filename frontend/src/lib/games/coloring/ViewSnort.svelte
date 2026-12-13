<script lang="ts">
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import type { ColoringMove, ColoringState } from './index';

	let { state, side, disabled, onMove }: ViewProps<ColoringState, ColoringMove> = $props();
</script>

<Board
	board={state.board}
	avoidOwn={false}
	turn={!disabled && side !== null ? side : null}
	onCell={(row, col) => onMove({ row, col })}
/>
