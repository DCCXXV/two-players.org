<script lang="ts">
	import Edge from '../hackenbush/Edge.svelte';
	import MoveHint from '../MoveHint.svelte';
	import { sideOf } from '../players';
	import type { ViewProps } from '../types';
	import { SIM_DOTS, SIM_SYMBOLS, type SimMove, type SimState } from './index';

	let { state: game, side, disabled, onMove }: ViewProps<SimState, SimMove> = $props();

	const RADIUS = 4;
	const CENTER = 4.6;
	const dots = Array.from({ length: SIM_DOTS }, (_, i) => {
		const angle = (i * Math.PI) / 3;
		return [CENTER + RADIUS * Math.cos(angle), CENTER * 0.89 + RADIUS * Math.sin(angle)];
	});
	const pairs = dots.flatMap((_, a) =>
		dots.slice(a + 1).map((_, i): [number, number] => [a, a + 1 + i])
	);

	let interactive = $derived(!disabled && side !== null);
	let selected = $state<number | null>(null);
	let hovered = $state<[number, number] | null>(null);

	$effect(() => {
		void game;
		void interactive;
		selected = null;
		hovered = null;
	});

	const free = (a: number, b: number) => a !== b && game.lines[a][b] === '';
	const isHovered = (a: number, b: number) => hovered?.[0] === a && hovered?.[1] === b;
	const isLast = (a: number, b: number) =>
		!!game.lastMove && game.lastMove.includes(a) && game.lastMove.includes(b);

	let closesTriangle = $derived.by(() => {
		if (!hovered || side === null) return false;
		const [a, b] = hovered;
		const mine = SIM_SYMBOLS[side];
		return dots.some((_, c) => game.lines[a][c] === mine && game.lines[b][c] === mine);
	});

	function join(from: number, to: number) {
		if (interactive && free(from, to)) onMove({ from, to });
	}

	function onDot(dot: number) {
		if (!interactive) return;
		if (selected === null || !free(selected, dot)) selected = selected === dot ? null : dot;
		else join(selected, dot);
	}

	function hoverDot(dot: number | null) {
		if (selected === null || dot === null || !free(selected, dot)) hovered = null;
		else hovered = [Math.min(selected, dot), Math.max(selected, dot)];
	}
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,30rem)]">
	<svg viewBox="0 0 9.2 8.2" class="block w-full select-none" role="group" aria-label="Sim board">
		{#if game.triangle}
			<polygon points={game.triangle.map((i) => dots[i].join()).join(' ')} class="fill-zinc-800" />
		{/if}

		{#each pairs as [a, b] (a * SIM_DOTS + b)}
			{@const owner = sideOf(game.lines[a][b], SIM_SYMBOLS)}
			{@const [x1, y1] = dots[a]}
			{@const [x2, y2] = dots[b]}
			{#if owner === null}
				<line {x1} {y1} {x2} {y2} stroke-width="0.03" class="stroke-zinc-800" />
				{#if isHovered(a, b) && side !== null && interactive}
					<Edge {x1} {y1} {x2} {y2} {side} width={0.14} opacity={0.5} />
				{/if}
			{:else}
				{#if isLast(a, b)}
					<line
						{x1}
						{y1}
						{x2}
						{y2}
						stroke-width="0.34"
						stroke-linecap="round"
						class="stroke-zinc-800"
					/>
				{/if}
				<Edge {x1} {y1} {x2} {y2} side={owner} width={0.14} />
			{/if}
		{/each}

		{#if interactive}
			{#each pairs as [a, b] (a * SIM_DOTS + b)}
				{#if free(a, b)}
					<line
						x1={dots[a][0]}
						y1={dots[a][1]}
						x2={dots[b][0]}
						y2={dots[b][1]}
						stroke="transparent"
						stroke-width="0.5"
						class="cursor-pointer outline-none"
						role="button"
						tabindex="0"
						aria-label="Join dots {a + 1} and {b + 1}"
						onclick={() => join(a, b)}
						onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && join(a, b)}
						onmouseenter={() => (hovered = [a, b])}
						onmouseleave={() => (hovered = null)}
						onfocus={() => (hovered = [a, b])}
						onblur={() => (hovered = null)}
					/>
				{/if}
			{/each}
		{/if}

		{#each dots as [x, y], i (i)}
			{#if selected === i}
				<circle cx={x} cy={y} r="0.36" fill="none" stroke-width="0.05" class="stroke-zinc-200" />
			{/if}
			<circle cx={x} cy={y} r="0.22" class="pointer-events-none fill-zinc-500" />
			{#if interactive}
				<circle
					cx={x}
					cy={y}
					r="0.55"
					fill="transparent"
					class="cursor-pointer"
					role="presentation"
					onclick={() => onDot(i)}
					onmouseenter={() => hoverDot(i)}
					onmouseleave={() => hoverDot(null)}
				/>
			{/if}
		{/each}
	</svg>
</div>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			{#if closesTriangle}
				That line closes a triangle of your own, so you would lose.
			{:else if selected !== null}
				Pick the dot to join it with.
			{:else}
				Pick a line or two dots. Do not close a triangle of your own.
			{/if}
		{/if}
	</MoveHint>
{/if}
