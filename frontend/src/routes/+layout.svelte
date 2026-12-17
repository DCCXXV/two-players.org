<script lang="ts">
	import { you } from '$lib/you';
	import '../app.css';
	import { page as pageStore } from '$app/state';
	import { onMount } from 'svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import HeaderWave from '$lib/components/ui/HeaderWave.svelte';
	import Footer from '$lib/components/ui/Footer.svelte';
	import PageMeta from '$lib/components/ui/PageMeta.svelte';
	import { GAME_CONFIGS } from '$lib/config/games';
	import { initTheme } from '$lib/theme';
	import {
		connectWebSocket,
		disconnectWebSocket,
		displayName,
		gameState,
		updateDisplayName
	} from '$lib/socketStore';

	let showNameModal = $state(false);
	let tempName = $state('');

	function openNameModal() {
		tempName = $displayName;
		showNameModal = true;
	}

	function closeNameModal() {
		showNameModal = false;
	}

	function saveName() {
		if (tempName.trim() && tempName !== $displayName) {
			updateDisplayName(tempName.trim());
		}
		closeNameModal();
	}

	function handleModalKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			closeNameModal();
		} else if (e.key === 'Enter') {
			saveName();
		}
	}

	onMount(() => {
		initTheme();
		console.log('Layout onMount: Attempting to call connectWebSocket...');
		connectWebSocket();

		const handleBeforeUnload = (event: BeforeUnloadEvent) => {
			if ($gameState && pageStore.url.pathname.includes('/play/tic-tac-toe/')) {
				event.preventDefault();
				event.returnValue = 'Are you sure you want to leave the room?';
			}
		};

		window.addEventListener('beforeunload', handleBeforeUnload);

		return () => {
			console.log('Layout onDestroy: Calling disconnectWebSocket');
			window.removeEventListener('beforeunload', handleBeforeUnload);
			disconnectWebSocket();
		};
	});

	let { children } = $props();

	const STATIC_PAGES: Record<string, string> = {
		contact: 'Contact',
		'privacy-policy': 'Privacy Policy',
		'terms-of-service': 'Terms of Service'
	};

	let crumbs = $derived.by(() => {
		const [section, gameId, roomId] = pageStore.url.pathname.split('/').filter(Boolean);
		if (section && STATIC_PAGES[section]) return [{ label: STATIC_PAGES[section] }];
		const game = section === 'play' && gameId ? GAME_CONFIGS[gameId] : undefined;
		if (!game) return [];
		const list: { label: string; href?: string }[] = [
			{ label: game.displayName, href: `/play/${game.path}` }
		];
		if (roomId)
			list.push({
				label: pageStore.data.room?.name ? $you.room(pageStore.data.room.name) : 'Room'
			});
		return list;
	});
</script>

<PageMeta meta={pageStore.data.meta} />

<div class="app-font grid min-h-screen w-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto]">
	<header
		class="xl-landscape:px-16 flex min-h-12 items-center justify-between gap-4 bg-linear-to-t from-zinc-900 to-zinc-800 px-4"
	>
		<nav class="flex min-w-0 items-center gap-2" aria-label="Breadcrumb">
			<a
				class="app-logo shrink-0 text-xl font-bold text-zinc-500 hover:brightness-80 md:text-2xl"
				href="/"
			>
				<span class="text-blue-400">two</span><span class="text-zinc-500">-</span><span
					class="text-red-400">players</span
				>.org
			</a>
			{#each crumbs as crumb, index (crumb.label)}
				{@const isLast = index === crumbs.length - 1}
				<span class="text-zinc-600 {isLast ? '' : 'hidden sm:inline'}" aria-hidden="true">/</span>
				{#if crumb.href && !isLast}
					<a
						href={crumb.href}
						class="hidden truncate text-zinc-400 transition-colors hover:text-blue-400 sm:inline"
						>{crumb.label}</a
					>
				{:else}
					<span class="truncate text-zinc-200" aria-current="page">{crumb.label}</span>
				{/if}
			{/each}
		</nav>
		<HeaderWave />
		{#if $displayName}
			<button
				onclick={openNameModal}
				class="h-10 max-w-35 min-w-26 shrink-0 cursor-pointer truncate rounded-none border-0 bg-transparent text-right text-zinc-300 hover:text-blue-400 focus:ring-0 sm:text-lg"
			>
				{$displayName}
			</button>
		{:else}
			<span class="flex min-w-26 shrink-0 items-center justify-center"
				><Spinner class="size-6" /></span
			>
		{/if}
	</header>
	<div class="xl-landscape:px-16 mt-4 min-h-[calc(100dvh-4rem)] w-full bg-zinc-900 px-4">
		<main class="w-full">
			{@render children()}
		</main>
	</div>
	<Footer />
</div>

{#if showNameModal}
	<div
		class="app-font fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80"
		onclick={closeNameModal}
		onkeydown={handleModalKeydown}
		role="button"
		tabindex="-1"
	>
		<div
			class="rounded-0 w-full max-w-md border-b-1 border-zinc-700 bg-zinc-900 p-6"
			onclick={(e) => e.stopPropagation()}
			role="dialog"
			tabindex="-1"
		>
			<h2 class="mb-4 text-center text-2xl text-blue-400">Change Display Name</h2>
			<input
				type="text"
				bind:value={tempName}
				class="mb-6 w-full rounded-none border-0 border-b-1 border-zinc-700 bg-zinc-900 px-4 py-2 text-center text-xl text-zinc-300 focus:border-blue-400 focus:ring-0"
				placeholder="Enter new name"
				autofocus
			/>
			<div class="flex justify-center gap-4">
				<button
					onclick={closeNameModal}
					class="cursor-pointer rounded-none border-b-1 border-red-400 bg-transparent px-6 py-2 text-lg text-red-400 hover:bg-red-400 hover:text-zinc-950"
				>
					Cancel
				</button>
				<button
					onclick={saveName}
					class="cursor-pointer rounded-none border-b-1 border-blue-400 bg-transparent px-6 py-2 text-lg text-blue-400 hover:bg-blue-400 hover:text-zinc-950"
				>
					Accept
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
</style>
