<script lang="ts">
	import { you } from '$lib/you';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { GAME_CONFIGS, type GameConfig } from '$lib/config/games';
	import {
		status,
		me,
		room,
		enterRoom,
		exitRoom,
		leaveRoom,
		sendMove as sendRoomMove,
		requestRematch
	} from '$lib/socketStore';
	import RematchButton from '$lib/components/ui/RematchButton.svelte';
	import Collapsible from '$lib/components/ui/Collapsible.svelte';
	import GameChat from '$lib/components/game/GameChat.svelte';
	import { Volume2, VolumeX, Link } from 'lucide-svelte';
	import { getGameModule } from '$lib/games';
	import type { Side } from '$lib/games/types';
	import SideMarker from './SideMarker.svelte';
	import StatusLine from './StatusLine.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';

	interface Props {
		gameConfig: GameConfig;
		roomId: string;
		roomName?: string;
	}

	let { gameConfig, roomId, roomName }: Props = $props();

	const module = getGameModule(gameConfig.id)!;
	const SIDES: Side[] = [0, 1];

	let moveSoundPlayer1: HTMLAudioElement;
	let moveSoundPlayer2: HTMLAudioElement;
	let gameOverSound: HTMLAudioElement;
	let prevTurn = $state<number | undefined>(undefined);
	let gameHasEnded = $state(false);
	let isMuted = $state(false);
	let copyLinkFeedback = $state<'idle' | 'copied' | 'error'>('idle');

	let view = $derived($room && $room.roomId === roomId ? $room : null);
	let roomState = $derived(view?.state?.gameType === gameConfig.id ? view.state : null);

	onMount(() => {
		const savedMuteState = localStorage.getItem('soundMuted');
		if (savedMuteState !== null) {
			isMuted = savedMuteState === 'true';
		}

		if (moveSoundPlayer1) moveSoundPlayer1.volume = 0.5;
		if (moveSoundPlayer2) moveSoundPlayer2.volume = 0.5;
		if (gameOverSound) gameOverSound.volume = 0.4;

		enterRoom(roomId);
		return () => exitRoom(roomId);
	});

	function toggleMute() {
		isMuted = !isMuted;
		localStorage.setItem('soundMuted', String(isMuted));
	}

	$effect(() => {
		const actual = view?.state?.gameType;
		if (actual && actual !== gameConfig.id && GAME_CONFIGS[actual]) {
			goto(`/play/${GAME_CONFIGS[actual].path}/${roomId}`, { replaceState: true });
		}
	});

	$effect(() => {
		if (view?.status === 'left') {
			goto(`/play/${gameConfig.path}`);
		}
	});

	$effect(() => {
		if (roomState && prevTurn === undefined) {
			prevTurn = roomState.game.currentTurn;
		}
	});

	$effect(() => {
		if (roomState && prevTurn !== undefined && roomState.game.currentTurn !== prevTurn) {
			if (!isMuted) {
				if (prevTurn === 0 && moveSoundPlayer1) {
					moveSoundPlayer1.currentTime = 0;
					moveSoundPlayer1.play().catch(() => {});
				} else if (prevTurn === 1 && moveSoundPlayer2) {
					moveSoundPlayer2.currentTime = 0;
					moveSoundPlayer2.play().catch(() => {});
				}
			}
			prevTurn = roomState.game.currentTurn;
		}
	});

	$effect(() => {
		if (roomState && roomState.game.winner && !gameHasEnded) {
			if (gameOverSound && !isMuted) {
				gameOverSound.currentTime = 0;
				gameOverSound.play().catch(() => {});
			}
			gameHasEnded = true;
		}
	});

	$effect(() => {
		if (roomState && roomState.game.winner === '' && gameHasEnded) {
			gameHasEnded = false;
		}
	});

	let online = $derived($status === 'online');
	let mySide = $derived(roomState?.side ?? null);
	let seated = $derived(roomState?.players.filter(Boolean).length ?? 0);
	let waiting = $derived(seated < 2);
	let myTurn = $derived(mySide !== null && roomState?.game.currentTurn === mySide);
	let names = $derived(
		SIDES.map((side) => {
			const player = roomState?.players[side];
			if (!player) return 'Waiting...';
			return player.id === $me?.id ? 'You' : player.name;
		}) as [string, string]
	);
	let rematchCount = $derived(roomState?.rematch.filter(Boolean).length ?? 0);
	let title = $derived($you.room(roomState?.name ?? roomName ?? 'Room'));

	function sendMove(move: unknown) {
		sendRoomMove(roomId, move);
	}

	function handleRematch() {
		requestRematch(roomId);
	}

	function handleLeaveRoom() {
		if (confirm('Are you sure you want to leave the room?')) {
			leaveRoom(roomId);
		}
	}

	async function handleCopyLink() {
		try {
			const roomUrl = `${window.location.origin}/play/${gameConfig.path}/${roomId}`;
			await navigator.clipboard.writeText(roomUrl);
			copyLinkFeedback = 'copied';
		} catch {
			copyLinkFeedback = 'error';
		}
		setTimeout(() => {
			copyLinkFeedback = 'idle';
		}, 2000);
	}

	let showCopyLinkButton = $derived(seated === 1 && roomState?.game.winner === '');
</script>

{#if view?.status === 'not_found' || view?.status === 'closed'}
	<div class="text-center">
		<h1 class="mb-4 text-3xl text-red-400">
			{view.status === 'closed' ? 'This room was closed' : 'Room not found'}
		</h1>
		<p class="mb-8 text-zinc-400">
			{view.status === 'closed'
				? 'Everyone left, so the room is gone.'
				: 'It may have been closed or the link is wrong.'}
		</p>
		<a
			href={`/play/${gameConfig.path}`}
			class="bg-blue-400 px-6 py-2 font-semibold text-zinc-950 hover:bg-blue-300">Go to lobby</a
		>
	</div>
{:else if roomState}
	<div class="mb-4 flex items-center justify-between">
		<div class="flex items-center gap-3">
			<h1 class="text-3xl text-blue-400">{title}</h1>
			<button
				onclick={toggleMute}
				class="rounded-0 flex items-center justify-center bg-transparent p-2 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-blue-400"
				aria-label={isMuted ? 'Unmute sounds' : 'Mute sounds'}
			>
				{#if isMuted}
					<VolumeX size={20} />
				{:else}
					<Volume2 size={20} />
				{/if}
			</button>
		</div>
		<button
			onclick={handleLeaveRoom}
			class="rounded-0 cursor-pointer bg-red-400 px-4 py-2 text-sm font-bold text-red-950 transition-colors hover:bg-red-500"
		>
			Leave Room
		</button>
	</div>

	<div class="flex flex-col justify-between gap-2 md:flex-row">
		<div class="w-full md:w-1/4">
			<Collapsible title="Players">
				{#if roomState.players.length > 0}
					<div class="w-full border-b-1 border-zinc-700 bg-zinc-900">
						{#each SIDES as side (side)}
							<div class="flex {side === 0 ? 'border-b-1 border-zinc-700' : ''}">
								<div class="w-10 border-r-1 border-zinc-700 p-2 text-center">
									<SideMarker {module} {side} />
								</div>
								<div class="flex w-full items-center justify-between gap-2 p-2 text-zinc-200">
									<span class="truncate">{names[side]}</span>
									{#if roomState.players[side] && !roomState.players[side]?.online}
										<span class="shrink-0 text-xs text-zinc-500">away</span>
									{/if}
								</div>
							</div>
						{/each}
					</div>
					{#if view?.notice}
						<p class="mt-2 text-sm text-zinc-400" aria-live="polite">{view.notice}</p>
					{/if}
					{#if roomState.game.winner != '' && mySide !== null}
						<div class="mt-4 w-full">
							<RematchButton {rematchCount} maxPlayers={2} onClick={handleRematch} />
						</div>
					{:else if showCopyLinkButton}
						<div class="mt-4 w-full">
							<button
								onclick={handleCopyLink}
								class="w-full cursor-pointer bg-blue-400 p-2 text-xl font-bold text-blue-950 transition-colors hover:bg-blue-500"
								aria-label="Copy room link"
							>
								<span class="flex items-center justify-center gap-2">
									<Link size={20} />
									{#if copyLinkFeedback === 'copied'}
										Link Copied!
									{:else if copyLinkFeedback === 'error'}
										Failed to copy
									{:else}
										Copy Room Link
									{/if}
								</span>
							</button>
						</div>
					{/if}
				{:else}
					<div class="w-full p-4 text-center">
						<p class="text-zinc-400">No players yet...</p>
					</div>
				{/if}
			</Collapsible>

			{#if roomState.spectators.length > 0}
				<div class="mt-4">
					<Collapsible
						title={`${roomState.spectators.length} Spectator${roomState.spectators.length == 1 ? '' : 's'}`}
					>
						<div class="w-full border-b-1 border-zinc-700 bg-zinc-950 p-1">
							<ul class="text-sm text-zinc-200">
								{#each roomState.spectators as spectator, index (index)}
									<li class="py-1">{$you.name(spectator)}</li>
								{/each}
							</ul>
						</div>
					</Collapsible>
				</div>
			{/if}
		</div>

		<div class="w-full {module.wide ? 'md:w-1/2' : 'md:w-2/5'}">
			{#if !online}
				<div
					class="mb-3 flex items-center justify-center gap-2 bg-zinc-800 p-2 text-sm text-zinc-300"
				>
					<Spinner class="size-4" />
					Connection lost. Reconnecting…
				</div>
			{/if}
			<module.View
				state={roomState.game}
				side={mySide}
				disabled={!online || waiting || !myTurn || !!roomState.game.winner}
				onMove={sendMove}
			/>
			<div class="mt-4">
				<StatusLine {module} state={roomState.game} {names} {waiting} />
			</div>
		</div>
		<div class="w-full md:w-1/4">
			<div class="h-[600px]">
				<GameChat {roomId} />
			</div>
		</div>
	</div>
{:else}
	<div class="text-center">
		<Spinner class="mb-4 size-14" />
		<p class="text-sm text-zinc-500">
			{#if !online}Connecting to the server.
			{/if}If this is taking too long, you can
			<a href={`/play/${gameConfig.path}`} class="text-blue-400 hover:underline">return to lobby</a
			>.
		</p>
	</div>
{/if}

<audio src={gameConfig.sounds.move1} bind:this={moveSoundPlayer1} preload="auto"></audio>
<audio src={gameConfig.sounds.move2} bind:this={moveSoundPlayer2} preload="auto"></audio>
<audio src={gameConfig.sounds.gameOver} bind:this={gameOverSound} preload="auto"></audio>
