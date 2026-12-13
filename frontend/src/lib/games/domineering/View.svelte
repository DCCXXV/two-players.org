<script lang="ts">
	import Board from '$lib/components/domineering/Board.svelte';
	import type { ViewProps } from '../types';
	import { DOMINEERING_SYMBOLS, type DomineeringMove, type DomineeringState } from './index';

	let { state, side, disabled, onMove }: ViewProps<DomineeringState, DomineeringMove> = $props();
</script>

<Board
	board={state.board}
	{disabled}
	mySymbol={side === null ? undefined : DOMINEERING_SYMBOLS[side]}
	onMove={(row: number, col: number) => onMove({ row, col })}
/>
