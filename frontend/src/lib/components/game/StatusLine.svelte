<script lang="ts">
	import type { AnyGameModule } from '$lib/games';
	import { DRAW, winnerSide, type BaseState, type Side } from '$lib/games/types';
	import SideMarker from './SideMarker.svelte';

	let {
		module,
		state,
		names,
		waiting = false,
		showScores = true
	}: {
		module: AnyGameModule;
		state: BaseState & Record<string, unknown>;
		names: [string, string];
		waiting?: boolean;
		showScores?: boolean;
	} = $props();

	const SIDES: Side[] = [0, 1];

	let winner = $derived(winnerSide(state, module.symbols));
	let turn = $derived((state.currentTurn === 1 ? 1 : 0) as Side);
	let scores = $derived(showScores ? (module.scores?.(state) ?? null) : null);

	const wins = (name: string) => (name === 'You' ? 'You win' : `${name} wins`);
	const turnOf = (name: string) => (name === 'You' ? 'Your turn' : `${name}'s turn`);
</script>

<div class="flex flex-col items-center gap-2 text-zinc-300">
	<p class="text-center text-xl" aria-live="polite">
		{#if state.winner === DRAW}
			Draw
		{:else if winner !== null}
			<SideMarker {module} side={winner} />
			{wins(names[winner])}
		{:else if waiting}
			Waiting for another player to join...
		{:else}
			<SideMarker {module} side={turn} />
			{turnOf(names[turn])}
		{/if}
	</p>
	{#if scores}
		<div class="flex gap-6 text-sm text-zinc-400">
			{#each SIDES as side (side)}
				<span>
					<SideMarker {module} {side} />
					{names[side]}: <span class="text-zinc-200 tabular-nums">{scores[side]}</span>
				</span>
			{/each}
		</div>
	{/if}
</div>
