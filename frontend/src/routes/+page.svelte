<script lang="ts">
	import { getAllGameConfigs } from '$lib/config/games';
	import GameCard from '$lib/components/ui/GameCard.svelte';
	import RoomsTable from '$lib/components/ui/RoomsTable.svelte';
	import { openRoomCounts } from '$lib/rooms';

	const games = getAllGameConfigs();

	function wheelScroll(node: HTMLElement) {
		const onWheel = (event: WheelEvent) => {
			if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
			const max = node.scrollWidth - node.clientWidth;
			if (max <= 0) return;
			event.preventDefault();
			node.scrollLeft += event.deltaY;
		};
		node.addEventListener('wheel', onWheel, { passive: false });
		return { destroy: () => node.removeEventListener('wheel', onWheel) };
	}

	const filters = [
		{ id: 'all', label: 'All' },
		{ id: 'impartial', label: 'Impartial' },
		{ id: 'partizan', label: 'Partizan' },
		...[...new Set(games.flatMap((g) => g.tags))].sort().map((tag) => ({ id: tag, label: tag }))
	];

	const sorts = [
		{ id: 'open', label: 'Most open rooms' },
		{ id: 'name', label: 'A–Z' },
		{ id: 'newest', label: 'Newest' }
	];

	let query = $state('');
	let filter = $state('all');
	let sort = $state('open');

	let visibleGames = $derived.by(() => {
		const q = query.trim().toLowerCase();
		const list = games.filter((game) => {
			const matchesQuery = !q || game.displayName.toLowerCase().includes(q);
			const matchesFilter = filter === 'all' || game.kind === filter || game.tags.includes(filter);
			return matchesQuery && matchesFilter;
		});
		if (sort === 'name') return list.sort((a, b) => a.displayName.localeCompare(b.displayName));
		if (sort === 'newest') return list.reverse();
		return list.sort((a, b) => ($openRoomCounts[b.id] ?? 0) - ($openRoomCounts[a.id] ?? 0));
	});
</script>

<div class="mx-auto max-w-6xl">
	<h1 class="app-heading mt-2 mb-6 text-2xl text-zinc-300">
		Your place for combinatorial games online.
	</h1>

	<section class="mb-10">
		<div class="mb-3 flex items-baseline gap-2 border-b-1 border-zinc-700 pb-1">
			<h2 class="text-xl font-semibold text-zinc-200">Games</h2>
			<span class="text-sm text-zinc-500">{games.length}</span>
		</div>

		<div class="mb-4 flex flex-wrap items-center gap-2 md:flex-nowrap">
			<input
				type="search"
				bind:value={query}
				placeholder="Search games…"
				class="w-full rounded-none border-1 border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-200 placeholder-zinc-500 focus:border-blue-400 focus:ring-0 sm:w-64 md:shrink-0"
			/>
			<div
				use:wheelScroll
				class="flex flex-wrap gap-1 md:min-w-0 md:flex-1 md:flex-nowrap md:overflow-x-auto md:[scrollbar-width:none] md:[&::-webkit-scrollbar]:hidden"
			>
				{#each filters as option (option.id)}
					<button
						type="button"
						onclick={() => (filter = option.id)}
						aria-pressed={filter === option.id}
						class="shrink-0 cursor-pointer border-1 px-3 py-1 text-xs whitespace-nowrap capitalize transition-colors {filter ===
						option.id
							? 'border-blue-400 text-blue-400'
							: 'border-zinc-700 text-zinc-300 hover:border-zinc-500'}"
					>
						{option.label}
					</button>
				{/each}
			</div>
			<label class="ml-auto flex shrink-0 items-center gap-2 text-xs text-zinc-400">
				Sort
				<select
					bind:value={sort}
					class="rounded-none border-1 border-zinc-700 bg-zinc-950 py-1 pr-8 pl-2 text-xs text-zinc-200 focus:border-blue-400 focus:ring-0"
				>
					{#each sorts as option (option.id)}
						<option value={option.id}>{option.label}</option>
					{/each}
				</select>
			</label>
		</div>

		{#if visibleGames.length > 0}
			<div
				class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
			>
				{#each visibleGames as game (game.id)}
					<GameCard {game} openRooms={$openRoomCounts[game.id] ?? 0} />
				{/each}
			</div>
		{:else}
			<div class="border-b-1 border-zinc-700 bg-zinc-800 p-8 text-center text-zinc-400">
				No games match your search.
			</div>
		{/if}

		<p class="mt-4 text-sm text-zinc-500">
			Missing a game? Request it on
			<a
				href="https://discord.gg/8s9NneBy"
				target="_blank"
				rel="noopener noreferrer"
				class="text-blue-400 hover:underline">Discord</a
			>.
		</p>
	</section>

	<RoomsTable id="rooms" />
</div>
