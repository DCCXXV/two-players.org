<script lang="ts">
	import { GAME_CONFIGS } from '$lib/config/games';
	import { OG_HEIGHT, OG_WIDTH } from '$lib/meta';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const game = $derived(data.card === 'site' ? null : GAME_CONFIGS[data.card]);
	const mosaic = ['hackenbush', 'dots-and-boxes', 'hex', 'amazons', 'connect-four', 'clobber'];
</script>

{#snippet wordmark(size: string)}
	<div class="app-logo font-bold text-zinc-500 {size}">
		<span class="text-blue-400">two</span><span class="text-zinc-500">-</span><span
			class="text-red-400">players</span
		>.org
	</div>
{/snippet}

<div
	id="og-card"
	class="app-font flex overflow-hidden bg-zinc-900 text-zinc-200"
	style="width: {OG_WIDTH}px; height: {OG_HEIGHT}px"
>
	{#if game}
		<div class="flex w-[500px] shrink-0 flex-col border-r-1 border-zinc-700 p-14">
			{@render wordmark('text-3xl')}
			<div class="my-auto">
				<h1
					class="app-heading leading-none text-zinc-100 {game.displayName.length > 8
						? 'text-[62px]'
						: 'text-[84px]'}"
				>
					{game.displayName}
				</h1>
				<div class="mt-6 flex flex-wrap gap-2 text-lg text-zinc-400">
					<span class="border-1 border-zinc-700 px-2 py-0.5 capitalize">{game.kind}</span>
					<span class="border-1 border-zinc-700 px-2 py-0.5">{game.boardSize}</span>
				</div>
			</div>
		</div>
		<div class="flex min-w-0 flex-1 items-center justify-center p-12">
			<img src="/img/{game.id}-preview.png" alt="" class="max-h-full max-w-full object-contain" />
		</div>
	{:else}
		<div class="flex w-[520px] shrink-0 flex-col border-r-1 border-zinc-700 p-14">
			{@render wordmark('text-5xl')}
			<h1 class="app-heading my-auto text-[56px] leading-tight text-zinc-100">
				Combinatorial games, online.
			</h1>
		</div>
		<div class="grid flex-1 grid-cols-3 grid-rows-2 gap-px bg-zinc-700">
			{#each mosaic as id (id)}
				<div class="flex items-center justify-center bg-zinc-900 p-5">
					<img src="/img/{id}-preview.png" alt="" class="max-h-full max-w-full object-contain" />
				</div>
			{/each}
		</div>
	{/if}
</div>
