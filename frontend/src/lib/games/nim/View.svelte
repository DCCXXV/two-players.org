<script lang="ts">
	import Board from '$lib/components/nim/Board.svelte';
	import type { ViewProps } from '../types';
	import type { NimMove, NimState } from './index';

	let { state, disabled, onMove }: ViewProps<NimState, NimMove> = $props();
</script>

<Board sticks={state.sticks} {disabled} onMove={(sticks: number) => onMove({ sticks })} />
