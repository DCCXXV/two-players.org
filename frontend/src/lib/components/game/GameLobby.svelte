<script lang="ts">
	import { goto } from '$app/navigation';
	import { GAME_MODES, type GameConfig } from '$lib/config/games';
	import CreateRoomForm from '$lib/components/forms/CreateRoomForm.svelte';
	import RoomsTable from '$lib/components/ui/RoomsTable.svelte';
	import GameInfo from '$lib/components/game/GameInfo.svelte';
	import GameGuide from '$lib/components/game/GameGuide.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import SoloGame from '$lib/components/game/SoloGame.svelte';
	import { getGameModule } from '$lib/games';
	import { page } from '$app/state';
	import { displayName } from '$lib/socketStore';

	interface Props {
		gameConfig: GameConfig;
	}

	let { gameConfig }: Props = $props();

	let module = $derived(getGameModule(gameConfig.id));

	let activeMode = $derived(page.url.searchParams.get('mode') === 'solo' ? 'solo' : 'online');

	let isCreatingRoom = $state(false);
	let createRoomForm = $state<CreateRoomForm>();

	async function handleRoomCreation(options: {
		Name: string;
		GameType: string;
		IsPrivate: boolean;
	}) {
		isCreatingRoom = true;

		try {
			const response = await fetch(import.meta.env.VITE_SOCKET_URL + '/api/v1/rooms', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-Display-Name': $displayName
				},
				body: JSON.stringify({
					name: options.Name,
					game_type: gameConfig.id,
					is_private: options.IsPrivate
				})
			});

			if (!response.ok) {
				const errorData = await response.json().catch(() => ({ message: 'Failed to create room' }));
				throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
			}

			const newRoom = await response.json();
			sessionStorage.setItem(`room_${newRoom.id}`, JSON.stringify(newRoom));
			goto(`/play/${gameConfig.path}/${newRoom.id}`);
		} catch (error) {
			console.error('Error creating room:', error);
			alert(`Error creating room: ${error instanceof Error ? error.message : 'Unknown error'}`);
		} finally {
			isCreatingRoom = false;
		}
	}
</script>

<div class="flex flex-col gap-6 lg:min-h-[calc(100dvh-4rem)] lg:flex-row">
	<div class="min-w-0 flex-1">
		<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
			<h1 class="app-heading text-3xl text-zinc-200">{gameConfig.displayName}</h1>
			<div class="flex flex-wrap gap-1">
				<Badge>{gameConfig.kind}</Badge>
				{#each gameConfig.tags as tag (tag)}
					<Badge>{tag}</Badge>
				{/each}
				<Badge>{gameConfig.boardSize}</Badge>
			</div>
		</div>

		<nav class="mt-3 mb-6 flex overflow-x-auto border-b-1 border-zinc-700" aria-label="Game modes">
			{#each GAME_MODES as mode (mode.id)}
				{#if gameConfig.modes.includes(mode.id)}
					<a
						href={mode.id === 'online' ? page.url.pathname : `?mode=${mode.id}`}
						data-sveltekit-noscroll
						data-sveltekit-replacestate
						aria-current={activeMode === mode.id ? 'page' : undefined}
						class="-mb-px border-b-2 px-4 py-2 whitespace-nowrap {activeMode === mode.id
							? 'border-blue-400 text-zinc-200'
							: 'border-transparent text-zinc-400 hover:text-zinc-200'}">{mode.label}</a
					>
				{:else}
					<span
						class="cursor-not-allowed px-4 py-2 whitespace-nowrap text-zinc-600"
						title="Coming soon">{mode.label} (soon)</span
					>
				{/if}
			{/each}
		</nav>

		{#if activeMode === 'solo' && module?.rules}
			<SoloGame {module} />
		{:else}
			{#if $displayName}
				<CreateRoomForm
					bind:this={createRoomForm}
					{gameConfig}
					displayName={$displayName}
					onRoomCreate={handleRoomCreation}
				/>
			{:else}
				<div
					class="flex w-full items-center justify-center border-2 border-zinc-500 p-4 md:max-w-120"
				>
					<p class="text-zinc-400">Initializing...</p>
				</div>
			{/if}

			<div class="mt-8">
				<RoomsTable gameId={gameConfig.id} onCreate={() => createRoomForm?.submit()} />
			</div>
		{/if}

		<GameGuide {gameConfig} />
	</div>

	<aside
		class="order-last border-zinc-700 lg:order-first lg:-mt-4 lg:-mb-12 lg:w-80 lg:shrink-0 lg:border-r-1 lg:pt-4 lg:pb-12 xl:w-96"
	>
		<GameInfo {gameConfig} />
	</aside>
</div>

{#if isCreatingRoom}
	<div class="fixed inset-0 z-10 flex items-center justify-center bg-black/50 opacity-80">
		<p class="app-heading text-xl">Creating room...</p>
	</div>
{/if}
