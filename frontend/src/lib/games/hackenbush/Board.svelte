<script lang="ts">
	import type { Side } from '../types';
	import Edge from './Edge.svelte';
	import { cut } from './index';

	let {
		nodes,
		edges,
		alive,
		lastEdge = -1,
		turn = null,
		onEdge
	}: {
		nodes: [number, number][];
		edges: [number, number, Side][];
		alive: boolean[];
		lastEdge?: number;
		turn?: Side | null;
		onEdge?: (edge: number) => void;
	} = $props();

	let TOP = $derived(Math.max(3, ...nodes.map(([, y]) => y)) + 0.4);
	const X = (node: number) => nodes[node][0];
	const Y = (node: number) => TOP - nodes[node][1];

	let hovered = $state<number | null>(null);

	$effect(() => {
		void alive;
		void turn;
		hovered = null;
	});

	let falling = $derived.by(() => {
		if (hovered === null) return new Set<number>();
		const after = cut({ nodes, edges }, alive, hovered);
		return new Set(alive.map((value, i) => (value && !after[i] ? i : -1)).filter((i) => i >= 0));
	});

	let visibleNodes = $derived(
		nodes
			.map((_, node) => node)
			.filter(
				(node) =>
					nodes[node][1] === 0 || edges.some(([a, b], i) => alive[i] && (a === node || b === node))
			)
	);

	const playable = (i: number) => turn !== null && alive[i] && edges[i][2] === turn;

	function activate(i: number) {
		if (playable(i)) onEdge?.(i);
	}
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,44rem)]">
	<svg
		viewBox="0 0 10 {TOP + 0.5}"
		class="block w-full select-none"
		role="group"
		aria-label="Hackenbush drawing"
	>
		<line x1="0.3" y1={TOP} x2="9.7" y2={TOP} stroke-width="0.06" class="stroke-zinc-500" />

		{#if lastEdge >= 0 && !alive[lastEdge]}
			{@const [a, b] = edges[lastEdge]}
			<line
				x1={X(a)}
				y1={Y(a)}
				x2={X(b)}
				y2={Y(b)}
				stroke-width="0.04"
				stroke-dasharray="0.12 0.1"
				class="stroke-zinc-600"
			/>
		{/if}

		{#each edges as [a, b, side], i (i)}
			{#if alive[i]}
				<Edge x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} {side} opacity={falling.has(i) ? 0.25 : 1} />
			{/if}
		{/each}

		{#each visibleNodes as node (node)}
			<circle cx={X(node)} cy={Y(node)} r="0.07" class="pointer-events-none fill-zinc-500" />
		{/each}

		{#each edges as [a, b, side], i (i)}
			{#if playable(i)}
				<line
					x1={X(a)}
					y1={Y(a)}
					x2={X(b)}
					y2={Y(b)}
					stroke="transparent"
					stroke-width="0.45"
					class="cursor-pointer outline-none"
					role="button"
					tabindex="0"
					aria-label="Cut edge {i + 1}, player {side + 1}"
					onclick={() => activate(i)}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && activate(i)}
					onmouseenter={() => (hovered = i)}
					onmouseleave={() => (hovered = null)}
					onfocus={() => (hovered = i)}
					onblur={() => (hovered = null)}
				/>
			{/if}
		{/each}
	</svg>
</div>
