<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_STROKE, SIDE_TEXT, shapeRadius } from '../players';
	import { OWARE_PITS, OWARE_SIDE, ownerOf } from './index';

	let {
		pits,
		stores,
		lastMove = null,
		captured = null,
		playable = [],
		onPit
	}: {
		pits: number[];
		stores: [number, number];
		lastMove?: number | null;
		captured?: number[] | null;
		playable?: number[];
		onPit?: (pit: number) => void;
	} = $props();

	const PIT_R = 0.42;
	const MAX_DOTS = 30;
	const GOLDEN = Math.PI * (3 - Math.sqrt(5));

	const center = (pit: number) =>
		pit < OWARE_SIDE ? { x: pit + 0.5, y: 1.5 } : { x: OWARE_PITS - 1 - pit + 0.5, y: 0.5 };

	function seedDots(count: number) {
		const n = Math.min(count, MAX_DOTS);
		if (n === 1) return { r: 0.075, dots: [[0, 0]] };
		const r = n <= 6 ? 0.075 : Math.max(0.035, 0.075 * Math.sqrt(6 / n));
		const spread = PIT_R - r - 0.06;
		return {
			r,
			dots: Array.from({ length: n }, (_, i) => {
				const radius = spread * Math.sqrt((i + 0.5) / n);
				return [radius * Math.cos(i * GOLDEN), radius * Math.sin(i * GOLDEN)];
			})
		};
	}

	let playableSet = $derived(new Set(playable));
	let capturedSet = $derived(new Set(captured ?? []));
	const indices = Array.from({ length: OWARE_PITS }, (_, i) => i);
	const STORE_X: [number, number] = [6.65, -0.65];
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,46rem)]">
	<svg
		viewBox="-1.25 -0.5 8.5 3"
		class="block w-full select-none"
		role="grid"
		aria-label="Oware board"
	>
		<rect x="-0.05" y="-0.05" width="6.1" height="2.1" rx="0.2" class="fill-zinc-900" />

		{#each [0, 1] as const as side (side)}
			<rect
				x={STORE_X[side] - 0.42}
				y="0.05"
				width="0.84"
				height="1.9"
				rx="0.42"
				fill="none"
				stroke-width="0.04"
				stroke-dasharray={side === 1 ? '0.001 0.1' : undefined}
				stroke-linecap="round"
				class={SIDE_STROKE[side]}
			/>
			<Glyph
				shape={SIDE_SHAPES[side]}
				x={STORE_X[side]}
				y={0.55}
				r={shapeRadius(side, 0.14)}
				class={SIDE_TEXT[side]}
			/>
			<text
				x={STORE_X[side]}
				y="1.38"
				text-anchor="middle"
				class="fill-zinc-200 text-[0.42px] font-semibold tabular-nums">{stores[side]}</text
			>
		{/each}

		{#each indices as pit (pit)}
			{@const { x, y } = center(pit)}
			{@const owner = ownerOf(pit)}
			{@const clickable = !!onPit && playableSet.has(pit)}
			{@const seeds = seedDots(pits[pit])}
			<circle
				cx={x}
				cy={y}
				r={PIT_R}
				stroke-width={owner === 0 ? 0.035 : 0.05}
				stroke-dasharray={owner === 1 ? '0.001 0.1' : undefined}
				stroke-linecap="round"
				class="{SIDE_STROKE[owner]} outline-none focus-visible:fill-zinc-700 {clickable
					? 'cursor-pointer fill-zinc-950 hover:fill-zinc-800'
					: 'fill-zinc-950'}"
				role="gridcell"
				tabindex={clickable ? 0 : -1}
				aria-label="Pit {(pit % OWARE_SIDE) + 1} of player {owner + 1}, {pits[pit]} seeds"
				onclick={() => clickable && onPit?.(pit)}
				onkeydown={(e) => clickable && (e.key === 'Enter' || e.key === ' ') && onPit?.(pit)}
			/>
			<g class="pointer-events-none">
				{#if lastMove === pit}
					<rect
						x={x - 0.47}
						y={y - 0.47}
						width="0.94"
						height="0.94"
						fill="none"
						stroke-width="0.035"
						class="stroke-zinc-500"
					/>
				{/if}
				{#if pits[pit] === 0 && capturedSet.has(pit)}
					<Glyph shape="cross" {x} {y} r={0.12} class="text-zinc-600" />
				{/if}
				{#each seeds.dots as [dx, dy], i (i)}
					<circle cx={x + dx} cy={y + dy} r={seeds.r} class="fill-zinc-300" />
				{/each}
				<text
					{x}
					y={owner === 0 ? y + 0.72 : y - 0.56}
					text-anchor="middle"
					class="fill-zinc-500 text-[0.24px] tabular-nums">{pits[pit]}</text
				>
			</g>
		{/each}
	</svg>
</div>
