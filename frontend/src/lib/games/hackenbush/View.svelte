<script lang="ts">
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import type { HackenbushMove, HackenbushState } from './index';

	let { state, side, disabled, onMove }: ViewProps<HackenbushState, HackenbushMove> = $props();
</script>

<Board
	nodes={state.nodes}
	edges={state.edges}
	alive={state.alive}
	lastEdge={state.lastEdge}
	turn={!disabled && side !== null ? side : null}
	onEdge={(edge) => onMove({ edge })}
/>
