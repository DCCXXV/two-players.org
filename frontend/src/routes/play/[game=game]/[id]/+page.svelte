<script lang="ts">
	import { getGameConfig } from '$lib/config/games';
	import GameRoom from '$lib/components/game/GameRoom.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let gameConfig = $derived(getGameConfig(data.gameId));
</script>

{#key data.roomId}
	<GameRoom {gameConfig} roomId={data.roomId} roomName={data.room?.name} />
{/key}
