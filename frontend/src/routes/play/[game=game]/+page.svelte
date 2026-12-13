<script lang="ts">
	import { getGameConfig } from '$lib/config/games';
	import GameLobby from '$lib/components/game/GameLobby.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let gameConfig = $derived(getGameConfig(data.gameId));
</script>

{#key gameConfig.id}
	<GameLobby {gameConfig} />
{/key}
