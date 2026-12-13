<script lang="ts">
	import Board from '$lib/components/dotsandboxes/Board.svelte';
	import type { ViewProps } from '../types';
	import { DOTS_AND_BOXES_SYMBOLS, type DotsAndBoxesMove, type DotsAndBoxesState } from './index';

	let { state, side, disabled, onMove }: ViewProps<DotsAndBoxesState, DotsAndBoxesMove> = $props();
</script>

<Board
	hLines={state.hLines}
	vLines={state.vLines}
	boxes={state.boxes}
	{disabled}
	mySymbol={side === null ? undefined : DOTS_AND_BOXES_SYMBOLS[side]}
	onMove={(type: string, row: number, col: number) => onMove({ type, row, col })}
/>
