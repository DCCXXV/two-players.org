<script lang="ts">
	import type { AnyGameModule } from '$lib/games';
	import type { BaseState, Side } from '$lib/games/types';
	import SideMarker from './SideMarker.svelte';
	import StatusLine from './StatusLine.svelte';

	type State = BaseState & Record<string, unknown>;

	let { module }: { module: AnyGameModule } = $props();

	const rules = module.rules!;
	const SIDES: Side[] = [0, 1];
	const NAMES: [string, string] = ['Player 1', 'Player 2'];
	const BORDERS = ['border-blue-400', 'border-red-400'];

	let history = $state<State[]>([rules.initial()]);
	let round = $state(0);
	let current = $derived(history[history.length - 1]);
	let turn = $derived((current.currentTurn === 1 ? 1 : 0) as Side);
	let over = $derived(current.winner !== '');
	let scores = $derived(module.scores?.(current) ?? null);

	function onMove(move: unknown) {
		if (over) return;
		const next = rules.play(current, turn, move);
		if (next) history = [...history, next];
	}

	function undo() {
		if (history.length > 1) history = history.slice(0, -1);
	}

	function restart() {
		history = [rules.initial()];
		round++;
	}
</script>

<div class="mx-auto flex w-full flex-col gap-4 {module.wide ? 'max-w-4xl' : 'max-w-lg'}">
	<div class="mx-auto grid w-full max-w-lg grid-cols-2 border-1 border-zinc-700">
		{#each SIDES as side (side)}
			{@const active = !over && turn === side}
			<div
				class="flex items-center gap-2 border-b-2 px-3 py-2 {side === 1
					? 'border-l-1 border-l-zinc-700'
					: ''} {active ? BORDERS[side] : 'border-b-transparent'}"
			>
				<SideMarker {module} {side} />
				<span class={active ? 'text-zinc-200' : 'text-zinc-500'}>{NAMES[side]}</span>
				{#if scores}
					<span class="ml-auto text-zinc-200 tabular-nums">{scores[side]}</span>
				{/if}
			</div>
		{/each}
	</div>

	<StatusLine {module} state={current} names={NAMES} showScores={false} />

	{#key round}
		<module.View state={current} side={turn} disabled={over} {onMove} />
	{/key}

	<div class="mx-auto grid w-full max-w-lg grid-cols-2 gap-2">
		<button
			type="button"
			class="cursor-pointer border-1 border-zinc-700 bg-zinc-800 p-2 text-zinc-200 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
			disabled={history.length < 2}
			onclick={undo}>Undo</button
		>
		<button
			type="button"
			class="cursor-pointer bg-blue-500 p-2 font-bold text-blue-950 hover:brightness-110"
			onclick={restart}>New game</button
		>
	</div>
</div>
