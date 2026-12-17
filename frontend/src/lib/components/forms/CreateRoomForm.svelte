<script lang="ts">
	import type { GameConfig } from '$lib/config/games';
	import Spinner from '$lib/components/ui/Spinner.svelte';

	interface Props {
		gameConfig: GameConfig;
		displayName: string;
		onRoomCreate: (options: { Name: string; GameType: string; IsPrivate: boolean }) => void;
	}

	let { gameConfig, displayName, onRoomCreate }: Props = $props();

	let isPrivateRoom = $state(false);
	let roomNameValue = $state('');
	let userHasEditedName = false;
	let form: HTMLFormElement;

	export function submit() {
		form.requestSubmit();
	}

	$effect(() => {
		if (displayName && !userHasEditedName) {
			roomNameValue = displayName + "'s room";
		}
	});

	function handleCreateRoom(event: Event) {
		event.preventDefault();
		if (!displayName) return;
		if (!roomNameValue.trim()) {
			alert('Room name cannot be empty!');
			return;
		}
		const roomDetails = {
			Name: roomNameValue,
			GameType: gameConfig.id,
			IsPrivate: isPrivateRoom
		};
		onRoomCreate(roomDetails);
		userHasEditedName = false;
		roomNameValue = displayName ? displayName + "'s room" : '';
		isPrivateRoom = false;
	}
</script>

<div class="w-full border-b-1 border-zinc-700 bg-zinc-800 p-4 md:max-w-120">
	<form id="create-room" bind:this={form} class="flex flex-col gap-4" onsubmit={handleCreateRoom}>
		<div class="relative">
			<input
				name="roomName"
				class="input app-heading w-full min-w-0 rounded-none border-0 border-b-1 border-zinc-500 bg-zinc-800 text-2xl text-blue-400 hover:border-blue-400 focus:ring-0"
				type="text"
				placeholder="Name of the room"
				bind:value={roomNameValue}
				oninput={() => (userHasEditedName = true)}
			/>
			{#if !displayName}
				<Spinner class="absolute top-1/2 right-2 size-6 -translate-y-1/2" />
			{/if}
		</div>
		<div class="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center"></div>
		<button
			type="submit"
			class="ms-auto w-50 cursor-pointer rounded-none bg-blue-400 p-2 font-bold text-zinc-950 disabled:cursor-wait"
			disabled={!displayName || !roomNameValue.trim()}
		>
			Create room
		</button>
	</form>
</div>
