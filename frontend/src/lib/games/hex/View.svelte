<script lang="ts">
	import type { ViewProps } from '../types';
	import Board from './Board.svelte';
	import { canSwap, type HexMove, type HexState } from './index';

	let { state, side, disabled, onMove }: ViewProps<HexState, HexMove> = $props();

	let interactive = $derived(!disabled && side !== null);
</script>

<Board
	board={state.board}
	winningPath={state.winningPath}
	turn={interactive ? side : null}
	onCell={(row, col) => onMove({ row, col })}
/>

{#if interactive && side !== null && canSwap(state, side)}
	<div class="mx-auto mt-3 flex max-w-md items-center justify-between gap-3 text-sm text-zinc-400">
		<span>Swap rule: take over the first stone instead of playing.</span>
		<button
			type="button"
			class="cursor-pointer border-1 border-zinc-700 bg-zinc-800 px-4 py-1.5 text-zinc-200 hover:border-blue-400"
			onclick={() => onMove({ swap: true })}>Swap</button
		>
	</div>
{/if}
