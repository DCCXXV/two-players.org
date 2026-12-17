<script lang="ts">
	import { onMount, tick, type ComponentProps } from 'svelte';
	import TicTacToeBoard from '$lib/components/tictactoe/Board.svelte';
	import DomineeringBoard from '$lib/components/domineering/Board.svelte';
	import DotsAndBoxesBoard from '$lib/components/dotsandboxes/Board.svelte';
	import NimBoard from '$lib/components/nim/Board.svelte';
	import ConnectFourBoard from '$lib/components/connectfour/Board.svelte';
	import { SCENES, type Frame, type SceneMove } from './scenes';
	import { getGameModule } from '$lib/games';
	import type { BaseState } from '$lib/games/types';
	import { seeded } from '$lib/games/hackenbush/picture';
	import { autoMove, bendLine } from './auto';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const scene = SCENES[data.game]();
	const module = getGameModule(data.game);

	type State = BaseState & Record<string, unknown>;

	function playScene(moves: SceneMove[], moveMs = 600, seed?: number, auto = 0): Frame[] {
		if (!module?.rules) throw new Error(`No rules for ${data.game}`);
		const random = seeded(seed ?? 1);
		let state: State = module.rules.initial(seed === undefined ? undefined : random);
		const frames: Frame[] = [{ props: { state }, holdMs: 800 }];
		const steps: SceneMove[] = [
			...moves,
			...Array.from({ length: auto }, () => (s: State) => autoMove(data.game, s, random))
		];
		for (const [i, step] of steps.entries()) {
			if (state.winner !== '') break;
			let move = typeof step === 'function' ? step(state) : step;
			if (data.game === 'sprouts') move = bendLine(state as never, move as never);
			const next = module.rules!.play(state, state.currentTurn === 1 ? 1 : 0, move);
			if (!next) throw new Error(`${data.game}: illegal move ${i} ${JSON.stringify(move)}`);
			state = next;
			frames.push({ props: { state }, holdMs: moveMs });
		}
		frames[frames.length - 1].holdMs = 2500;
		return frames;
	}

	const frames: Frame[] =
		'moves' in scene ? playScene(scene.moves, scene.moveMs, scene.seed, scene.auto) : scene.frames;
	let index = $state(0);
	let target: HTMLDivElement;

	onMount(() => {
		const w = window as unknown as Record<string, unknown>;
		w.__gifFrames = frames.map((f) => f.holdMs);
		w.__gifSetFrame = async (i: number) => {
			index = i;
			await tick();
			const label = frames[i].click;
			if (label) {
				const button = [...target.querySelectorAll('button')].find(
					(b) => b.textContent?.trim() === label
				);
				button?.click();
				await tick();
			}
		};
	});
</script>

<svelte:head>
	<style>
		*,
		*::before,
		*::after {
			transition: none !important;
			animation: none !important;
		}
	</style>
</svelte:head>

<div class="flex justify-center">
	<div
		id="gif-target"
		bind:this={target}
		class="max-w-full bg-zinc-900 p-2"
		style:width="{scene.width}px"
	>
		{#if data.game === 'tic-tac-toe'}
			<TicTacToeBoard {...frames[index].props as ComponentProps<typeof TicTacToeBoard>} />
		{:else if data.game === 'domineering'}
			<DomineeringBoard {...frames[index].props as ComponentProps<typeof DomineeringBoard>} />
		{:else if data.game === 'dots-and-boxes'}
			<DotsAndBoxesBoard {...frames[index].props as ComponentProps<typeof DotsAndBoxesBoard>} />
		{:else if data.game === 'nim'}
			<NimBoard {...frames[index].props as unknown as ComponentProps<typeof NimBoard>} />
		{:else if data.game === 'connect-four'}
			<ConnectFourBoard {...frames[index].props as ComponentProps<typeof ConnectFourBoard>} />
		{:else if module && 'moves' in scene}
			<module.View
				state={frames[index].props.state as State}
				side={null}
				disabled
				onMove={() => {}}
			/>
		{/if}
	</div>
</div>
