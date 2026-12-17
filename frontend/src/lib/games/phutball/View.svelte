<script lang="ts">
	import Edge from '../hackenbush/Edge.svelte';
	import MoveHint from '../MoveHint.svelte';
	import type { ViewProps } from '../types';
	import {
		PHUTBALL_COLS,
		PHUTBALL_ROWS,
		follow,
		jumpsFrom,
		same,
		type PhutballMove,
		type PhutballState,
		type Point
	} from './index';

	let { state: game, side, disabled, onMove }: ViewProps<PhutballState, PhutballMove> = $props();

	const ROWS = PHUTBALL_ROWS;
	const COLS = PHUTBALL_COLS;
	const PAD = 0.7;
	const rows = Array.from({ length: ROWS }, (_, i) => i);
	const cols = Array.from({ length: COLS }, (_, i) => i);

	let interactive = $derived(!disabled && side !== null);
	let jumps = $state<Point[]>([]);
	let hovered = $state<Point | null>(null);

	$effect(() => {
		void game;
		void interactive;
		jumps = [];
	});

	let shown = $derived(follow(game.men, game.ball, jumps) ?? { men: game.men, ball: game.ball });
	let targets = $derived(interactive ? jumpsFrom(shown.men, shown.ball).map(({ to }) => to) : []);
	let trail = $derived(
		jumps.length > 0
			? [game.ball, ...jumps]
			: (game.lastMove?.length ?? 0) > 1
				? game.lastMove!
				: []
	);
	let lastMan = $derived(
		jumps.length === 0 && game.lastMove?.length === 1 ? game.lastMove[0] : null
	);

	const isTarget = (point: Point) => targets.some((to) => same(to, point));

	function jump(to: Point) {
		const next = [...jumps, to];
		const after = follow(game.men, game.ball, next);
		if (!after) return;
		if (jumpsFrom(after.men, after.ball).length === 0) onMove({ jumps: next });
		else jumps = next;
	}

	function activate(point: Point) {
		if (!interactive) return;
		if (isTarget(point)) jump(point);
		else if (jumps.length === 0 && !game.men[point[0]][point[1]] && !same(game.ball, point)) {
			onMove({ place: point });
		}
	}

	const press = (point: Point) => (e: KeyboardEvent) => {
		if (e.key === 'Enter' || e.key === ' ') activate(point);
	};
</script>

<div class="mx-auto w-full max-w-[min(100vw-2rem,30rem)]">
	<svg
		viewBox="{-PAD} {-PAD - 0.8} {COLS - 1 + PAD * 2} {ROWS - 1 + PAD * 2 + 1.6}"
		class="block w-full select-none"
		role="grid"
		aria-label="Phutball board"
	>
		{#each rows as r (r)}
			<line x1="0" y1={r} x2={COLS - 1} y2={r} stroke-width="0.04" class="stroke-zinc-700" />
		{/each}
		{#each cols as c (c)}
			<line x1={c} y1="0" x2={c} y2={ROWS - 1} stroke-width="0.04" class="stroke-zinc-700" />
		{/each}
		<Edge x1={0} y1={0} x2={COLS - 1} y2={0} side={0} width={0.14} />
		<Edge x1={0} y1={ROWS - 1} x2={COLS - 1} y2={ROWS - 1} side={1} width={0.14} />

		{#if trail.length > 0}
			<polyline
				points={trail.map(([r, c]) => `${c},${r}`).join(' ')}
				fill="none"
				stroke-width="0.08"
				stroke-dasharray="0.2 0.16"
				class="stroke-zinc-500"
			/>
		{/if}

		{#each rows as r (r)}
			{#each cols as c (c)}
				{@const point = [r, c] as Point}
				{@const man = shown.men[r][c]}
				{@const ball = same(shown.ball, point)}
				{@const target = isTarget(point)}
				{@const playable =
					interactive && (target || (jumps.length === 0 && !man && !same(game.ball, point)))}
				<rect
					x={c - 0.5}
					y={r - 0.5}
					width="1"
					height="1"
					class="fill-transparent outline-none focus-visible:fill-zinc-700/60 {playable
						? 'cursor-pointer'
						: ''}"
					role="gridcell"
					tabindex={playable ? 0 : -1}
					aria-label="Row {r + 1}, column {c + 1}{ball ? ', ball' : man ? ', man' : ''}{target
						? ', jump here'
						: ''}"
					onclick={() => activate(point)}
					onkeydown={press(point)}
					onmouseenter={() => (hovered = point)}
					onmouseleave={() => (hovered = null)}
				/>
				<g class="pointer-events-none">
					{#if man}
						<circle cx={c} cy={r} r="0.36" class="fill-zinc-500" />
						{#if lastMan && same(lastMan, point)}
							<rect
								x={c - 0.46}
								y={r - 0.46}
								width="0.92"
								height="0.92"
								fill="none"
								stroke-width="0.04"
								class="stroke-zinc-500"
							/>
						{/if}
					{:else if target}
						<circle
							cx={c}
							cy={r}
							r="0.3"
							stroke-width="0.07"
							stroke-dasharray="0.14 0.1"
							class="fill-zinc-900 stroke-zinc-200"
						/>
					{:else if playable && hovered && same(hovered, point)}
						<circle cx={c} cy={r} r="0.36" class="fill-zinc-500" opacity="0.4" />
					{/if}
				</g>
			{/each}
		{/each}

		{#each targets.filter(([r]) => r < 0 || r >= ROWS) as [r, c] (`${r} ${c}`)}
			<circle
				cx={c}
				cy={r}
				r="0.3"
				stroke-width="0.07"
				stroke-dasharray="0.14 0.1"
				class="cursor-pointer fill-zinc-900 stroke-zinc-200 outline-none focus-visible:fill-zinc-700"
				role="button"
				tabindex="0"
				aria-label="Jump off the board"
				onclick={() => jump([r, c])}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && jump([r, c])}
			/>
		{/each}

		<g class="pointer-events-none">
			<circle cx={shown.ball[1]} cy={shown.ball[0]} r="0.38" class="fill-zinc-100" />
			<circle cx={shown.ball[1]} cy={shown.ball[0]} r="0.13" class="fill-zinc-900" />
		</g>
	</svg>
</div>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			{#if jumps.length > 0}
				Keep jumping or stop here.
			{:else if targets.length > 0}
				Place a man or jump to a dashed circle.
			{:else}
				Place a man on any empty point.
			{/if}
		{/if}
	</MoveHint>
	<div class="mt-2 flex justify-center gap-2 {jumps.length > 0 ? '' : 'invisible'}">
		<button
			type="button"
			class="cursor-pointer border-1 border-zinc-700 bg-zinc-800 px-4 py-1.5 text-sm text-zinc-200 hover:border-blue-400"
			onclick={() => onMove({ jumps })}>Stop here</button
		>
		<button
			type="button"
			class="cursor-pointer border-1 border-zinc-700 bg-zinc-900 px-4 py-1.5 text-sm text-zinc-400 hover:border-zinc-500"
			onclick={() => (jumps = [])}>Take back</button
		>
	</div>
{/if}
