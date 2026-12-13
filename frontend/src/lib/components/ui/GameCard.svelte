<script lang="ts">
	import type { GameConfig } from '$lib/config/games';
	import { theme, gameplayGif, gameplayPreview } from '$lib/theme';
	import Badge from './Badge.svelte';

	let { game, openRooms = 0 }: { game: GameConfig; openRooms?: number } = $props();

	let hovering = $state(false);
</script>

<a
	href="/play/{game.path}"
	class="group flex flex-col border-b-1 border-zinc-700 bg-zinc-800 transition-colors hover:border-blue-400"
	onmouseenter={() => (hovering = true)}
	onmouseleave={() => (hovering = false)}
	onfocus={() => (hovering = true)}
	onblur={() => (hovering = false)}
>
	<div class="m-2 mb-0 aspect-square overflow-hidden border-1 border-zinc-700 bg-zinc-950">
		<img
			src={hovering ? gameplayGif(game.id, $theme) : gameplayPreview(game.id, $theme)}
			alt="{game.displayName} gameplay"
			loading="lazy"
			class="h-full w-full object-contain"
		/>
	</div>
	<div class="flex items-baseline justify-between gap-2 px-2 pt-2">
		<h3 class="truncate font-semibold text-zinc-200 group-hover:text-blue-400">
			{game.displayName}
		</h3>
		{#if openRooms > 0}
			<span class="flex shrink-0 items-center gap-1 text-[11px] text-zinc-400" title="Open rooms">
				<span class="h-1.5 w-1.5 bg-blue-400"></span>{openRooms}
			</span>
		{/if}
	</div>
	<div class="flex flex-wrap gap-1 px-2 pt-1.5 pb-2">
		<Badge>{game.kind}</Badge>
		{#each game.tags as tag (tag)}
			<Badge>{tag}</Badge>
		{/each}
	</div>
</a>
