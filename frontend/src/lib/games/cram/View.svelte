<script lang="ts">
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import type { CramMove, CramState } from './index';

	let { state, side, disabled, onMove }: ViewProps<CramState, CramMove> = $props();
</script>

<Board board={state.board} turn={!disabled && side !== null ? side : null} onPlace={onMove} />
