<script lang="ts">
	import { onMount } from 'svelte';
	import { GAME_CONFIGS } from '$lib/config/games';
	import { rooms, roomsLoading, roomsError, loadRooms } from '$lib/rooms';
	import { you } from '$lib/you';
	import Spinner from '$lib/components/ui/Spinner.svelte';

	let { gameId, id, onCreate }: { gameId?: string; id?: string; onCreate?: () => void } = $props();

	let visible = $derived(gameId ? $rooms.filter((room) => room.game_type === gameId) : $rooms);

	function timeAgo(iso?: string) {
		if (!iso) return '';
		const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
		if (minutes < 1) return 'just now';
		if (minutes < 60) return `${minutes} min ago`;
		const hours = Math.floor(minutes / 60);
		return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} d ago`;
	}

	onMount(() => {
		loadRooms();
	});
</script>

<section {id} class="mb-10">
	<div class="mb-3 flex items-baseline justify-between border-b-1 border-zinc-700 pb-1">
		<h2 class="text-xl font-semibold text-zinc-200">Open rooms</h2>
	</div>
	{#if $roomsLoading}
		<div class="flex justify-center border-b-1 border-zinc-700 bg-zinc-800 p-6">
			<Spinner class="size-6" />
		</div>
	{:else if $roomsError}
		<div class="border-b-1 border-zinc-700 bg-zinc-800 p-6 text-center">
			<p class="text-red-400">Error: {$roomsError}</p>
			<button
				type="button"
				class="mt-4 cursor-pointer bg-blue-400 px-6 py-1.5 font-semibold text-zinc-950 hover:bg-blue-300"
				onclick={loadRooms}>Try again</button
			>
		</div>
	{:else if visible.length === 0}
		<div class="border-b-1 border-zinc-700 bg-zinc-800 p-6 text-center text-zinc-400">
			{#if onCreate}
				No open rooms for this game.
				<a
					href="#create-room"
					class="text-blue-400 underline"
					onclick={(event) => {
						event.preventDefault();
						onCreate();
					}}>Create one!</a
				>
			{:else}
				No open rooms right now. Pick a game and create one!
			{/if}
		</div>
	{:else}
		<div class="overflow-x-auto">
			<table class="w-full text-left text-sm">
				<thead class="text-xs text-zinc-400">
					<tr class="border-b-1 border-zinc-700">
						<th class="px-3 py-2 font-medium">Room</th>
						{#if !gameId}
							<th class="px-3 py-2 font-medium">Game</th>
						{/if}
						<th class="px-3 py-2 font-medium">Players</th>
						<th class="hidden px-3 py-2 font-medium sm:table-cell">Created</th>
						<th class="px-3 py-2"></th>
					</tr>
				</thead>
				<tbody>
					{#each visible as room (room.id)}
						{@const game = GAME_CONFIGS[room.game_type]}
						<tr class="border-b-1 border-zinc-700 hover:bg-zinc-800">
							<td class="px-3 py-2 text-zinc-200">{$you.room(room.name)}</td>
							{#if !gameId}
								<td class="px-3 py-2 text-zinc-300">{game?.displayName ?? room.game_type}</td>
							{/if}
							<td class="px-3 py-2 text-zinc-300">{room.other_player ? '2/2' : '1/2'}</td>
							<td class="hidden px-3 py-2 text-zinc-400 sm:table-cell">
								{timeAgo(room.created_at)}
							</td>
							<td class="px-3 py-2 text-right">
								<a
									href="/play/{game?.path ?? room.game_type}/{room.id}"
									class={room.other_player
										? 'border-1 border-zinc-700 px-3 py-1 text-zinc-200 hover:border-blue-400'
										: 'bg-blue-400 px-3 py-1 font-semibold text-zinc-950 hover:bg-blue-300'}
									>{room.other_player ? 'Watch' : 'Join'}</a
								>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>
