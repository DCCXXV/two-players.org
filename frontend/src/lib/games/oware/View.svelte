<script lang="ts">
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import { legalPits, type OwareMove, type OwareState } from './index';

	let { state, side, disabled, onMove }: ViewProps<OwareState, OwareMove> = $props();

	let interactive = $derived(!disabled && side !== null);
	let playable = $derived(interactive && side !== null ? legalPits(state.pits, side) : []);
</script>

<Board
	pits={state.pits}
	stores={state.stores}
	lastMove={state.lastMove}
	captured={state.captured}
	{playable}
	onPit={(pit) => onMove({ pit })}
/>
