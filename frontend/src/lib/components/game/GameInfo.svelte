<script lang="ts">
	import type { GameConfig } from '$lib/config/games';
	import { theme, gameplayGif } from '$lib/theme';

	interface Props {
		gameConfig: GameConfig;
	}

	let { gameConfig }: Props = $props();
</script>

<div class="flex flex-col gap-4 py-1 text-sm lg:pr-5">
	<h2 class="text-xs font-semibold tracking-wider text-zinc-400 uppercase">How to play</h2>

	<p class="text-zinc-300">{gameConfig.description}</p>

	<img
		src={gameplayGif(gameConfig.id, $theme)}
		alt="{gameConfig.displayName} gameplay"
		class="mx-auto w-full max-w-56"
	/>

	<ol class="flex flex-col gap-2">
		{#each gameConfig.rules as rule, index (index)}
			<li class="flex gap-2.5 text-zinc-300">
				<span
					class="flex h-5 w-5 shrink-0 items-center justify-center bg-zinc-800 text-xs text-zinc-400"
					>{index + 1}</span
				>
				<span>{rule}</span>
			</li>
		{/each}
	</ol>
</div>
