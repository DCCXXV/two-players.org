<script lang="ts">
	import type { GameConfig } from '$lib/config/games';
	import { GAME_GUIDES } from '$lib/config/guides';

	let { gameConfig }: { gameConfig: GameConfig } = $props();

	let guide = $derived(GAME_GUIDES[gameConfig.id]);
	let revealed = $state(false);
</script>

{#if guide}
	<section
		class="mt-12 grid gap-8 border-t-1 border-zinc-700 pt-6 text-sm leading-relaxed md:grid-cols-2"
		aria-label="About {gameConfig.displayName}"
	>
		<div>
			<h2 class="app-heading mb-3 text-xl text-zinc-200">About {gameConfig.displayName}</h2>
			{#each guide.about as paragraph, index (index)}
				<p class="mb-3 text-zinc-400">{paragraph}</p>
			{/each}
		</div>
		<div>
			<h2 class="app-heading mb-3 text-xl text-zinc-200">{gameConfig.displayName} strategy</h2>
			<div class="relative overflow-hidden">
				<ul
					class="flex flex-col gap-2 transition-[filter] duration-300 {revealed
						? ''
						: 'pointer-events-none blur-sm select-none'}"
					aria-hidden={!revealed}
				>
					{#each guide.strategy as tip, index (index)}
						<li class="flex gap-2.5 text-zinc-400">
							<span class="mt-2 h-1 w-1 shrink-0 bg-zinc-500" aria-hidden="true"></span>
							<span>{tip}</span>
						</li>
					{/each}
				</ul>
				{#if !revealed}
					<button
						type="button"
						class="absolute inset-0 flex cursor-pointer items-center justify-center border-1 border-zinc-700 bg-zinc-950/70 hover:border-zinc-500 hover:bg-zinc-950/60"
						aria-expanded="false"
						onclick={() => (revealed = true)}
					>
						<span class="text-sm text-zinc-300">Click to reveal</span>
					</button>
				{/if}
			</div>
		</div>
	</section>
{/if}
