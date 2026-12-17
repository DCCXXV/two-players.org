<script lang="ts">
	import MoveHint from '../MoveHint.svelte';
	import type { Side, ViewProps } from '../types';
	import { SPROUTS_SIZE, canJoin, lives, segmentsTouch, type Line, type Point } from './geometry';
	import type { SproutsMove, SproutsState } from './index';
	import { dotChoices, finishDrawing, middleChoice, route } from './stroke';

	let { state: game, side, disabled, onMove }: ViewProps<SproutsState, SproutsMove> = $props();

	const SNAP = 50;
	const TAP = 18;
	const DOT = 13;
	const WIDTH = 10;

	let svg: SVGSVGElement;
	let stroke = $state<Point[]>([]);
	let from = $state<number | null>(null);
	let armed = $state<number | null>(null);
	let crossed = $state(false);
	let pending = $state<Line | null>(null);
	let dot = $state(0);
	let problem = $state('');

	let interactive = $derived(!disabled && side !== null);
	let left = $derived(game.dots.map((_, i) => lives(game.arcs, i)));
	let choices = $derived(pending ? dotChoices(game, pending) : []);
	let path = $derived(
		pending ? [game.dots[pending.from], ...pending.points, game.dots[pending.to]] : []
	);

	function clear() {
		stroke = [];
		from = null;
		armed = null;
		crossed = false;
		pending = null;
		problem = '';
	}

	$effect(() => {
		void game;
		void interactive;
		clear();
	});

	const distance = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1]);
	const round = ([x, y]: Point): Point => [Math.round(x), Math.round(y)];
	const join = (points: Point[]) => points.map((p) => p.join()).join(' ');

	function locate(event: PointerEvent): Point {
		const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
			svg.getScreenCTM()!.inverse()
		);
		return [x, y];
	}

	function crosses(next: Point) {
		if (stroke.length < 2) return false;
		const p = round(stroke[stroke.length - 1]);
		const q = round(next);
		const own = stroke
			.slice(0, -2)
			.some((r, i) => segmentsTouch(p, q, round(r), round(stroke[i + 1])));
		const start = game.dots[from!];
		const end = game.dots.find((d, i) => left[i] > 0 && distance(d, next) < DOT * 2);
		if (distance(start, next) < DOT * 2 || end) return false;
		return (
			own ||
			game.arcs.some(({ points }) =>
				points.some((r, i) => i > 0 && segmentsTouch(p, q, points[i - 1], r))
			)
		);
	}

	function accept(line: Line | null, message: string) {
		armed = null;
		if (!line) {
			problem = message;
			return;
		}
		problem = '';
		pending = line;
		dot = middleChoice(game, line);
	}

	function connect(index: number) {
		if (armed === null) {
			armed = index;
			problem = '';
		} else if (!canJoin(game.arcs, armed, index)) {
			armed = null;
			problem = 'That dot needs two free lines for a loop.';
		} else {
			accept(route(game, armed, index), 'No easy way through. Try drawing the line yourself.');
		}
	}

	function onDown(event: PointerEvent, index: number) {
		if (!interactive || left[index] === 0 || !event.isPrimary) return;
		event.preventDefault();
		(event.currentTarget as Element).setPointerCapture(event.pointerId);
		pending = null;
		problem = '';
		crossed = false;
		from = index;
		stroke = [game.dots[index]];
	}

	function onMovePointer(event: PointerEvent) {
		if (from === null) return;
		const next = locate(event);
		if (distance(stroke[stroke.length - 1], next) < 4) return;
		if (crosses(next)) crossed = true;
		stroke = [...stroke, next];
	}

	function onUp(event: PointerEvent) {
		if (from === null) return;
		const start = from;
		const drawn = stroke;
		const end = locate(event);
		from = null;
		stroke = [];
		crossed = false;
		if (drawn.every((p) => distance(p, game.dots[start]) < TAP)) {
			connect(start);
			return;
		}
		armed = null;
		const target = game.dots
			.map((p, i) => ({ i, d: distance(p, end) }))
			.filter(({ i, d }) => d < SNAP && left[i] > 0)
			.sort((a, b) => a.d - b.d)[0]?.i;
		if (target === undefined) {
			problem = 'End the line on a dot that still has a free line.';
		} else if (!canJoin(game.arcs, start, target)) {
			problem = 'That dot needs two free lines for a loop.';
		} else {
			accept(
				finishDrawing(game, start, target, drawn.slice(1)),
				'Lines cannot cross or touch. Try again.'
			);
		}
	}

	function slide(event: PointerEvent | MouseEvent) {
		if (!pending || (event instanceof PointerEvent && event.buttons === 0)) return;
		const at = locate(event as PointerEvent);
		const line = pending;
		dot = choices.reduce((best, i) =>
			distance(line.points[i], at) < distance(line.points[best], at) ? i : best
		);
	}

	function onLineKey(event: KeyboardEvent) {
		const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		const next = choices[choices.indexOf(dot) + step];
		if (next !== undefined) dot = next;
	}

	function place() {
		if (!pending) return;
		const { from, to, points } = pending;
		onMove({ from, to, points: points.map(([x, y]): Point => [x, y]), dot });
	}

	function holdScroll(node: SVGSVGElement) {
		const onTouch = (event: TouchEvent) => {
			if ((event.target as Element).closest('[data-drag]')) event.preventDefault();
		};
		node.addEventListener('touchstart', onTouch, { passive: false });
		return { destroy: () => node.removeEventListener('touchstart', onTouch) };
	}

	const lineClass = (owner: Side) => (owner === 0 ? 'stroke-blue-400' : 'stroke-red-400');
	const dash = (owner: Side) => (owner === 0 ? undefined : `0.01 ${WIDTH * 2.2}`);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && clear()} />

{#snippet curve(points: Point[], owner: Side, opacity: number)}
	<polyline
		points={join(points)}
		fill="none"
		{opacity}
		stroke-width={WIDTH}
		stroke-linecap="round"
		stroke-linejoin="round"
		stroke-dasharray={dash(owner)}
		class="pointer-events-none {lineClass(owner)}"
	/>
{/snippet}

<div class="mx-auto w-full max-w-[min(100vw-2rem,36rem)]">
	<svg
		bind:this={svg}
		use:holdScroll
		viewBox="0 0 {SPROUTS_SIZE} {SPROUTS_SIZE}"
		class="block w-full select-none"
		role="group"
		aria-label="Sprouts drawing"
		onpointermove={onMovePointer}
		onpointerup={onUp}
		onpointercancel={clear}
	>
		<rect
			x="2"
			y="2"
			width={SPROUTS_SIZE - 4}
			height={SPROUTS_SIZE - 4}
			stroke-width="3"
			class="fill-zinc-950 stroke-zinc-700"
		/>

		{#each game.arcs as arc, i (i)}
			{@render curve(arc.points, arc.side, 1)}
		{/each}

		{#if from !== null && side !== null}
			{@render curve(stroke, side, crossed ? 0.25 : 0.7)}
		{/if}

		{#if pending && side !== null}
			{@render curve(path, side, 0.7)}
			<polyline
				points={join(path)}
				fill="none"
				stroke="transparent"
				stroke-width="70"
				class="cursor-pointer outline-none"
				data-drag
				role="slider"
				tabindex="0"
				aria-label="Position of the new dot"
				aria-valuemin={0}
				aria-valuemax={choices.length - 1}
				aria-valuenow={choices.indexOf(dot)}
				onpointerdown={(e) => {
					e.currentTarget.setPointerCapture(e.pointerId);
					slide(e);
				}}
				onpointermove={slide}
				onkeydown={onLineKey}
			/>
			<circle
				cx={pending.points[dot][0]}
				cy={pending.points[dot][1]}
				r={DOT + 2}
				stroke-width="4"
				class="pointer-events-none fill-zinc-950 stroke-zinc-200"
			/>
		{/if}

		{#each game.dots as [x, y], i (i)}
			{@const open = left[i] > 0}
			{#if i === armed || i === from}
				<circle
					cx={x}
					cy={y}
					r={DOT + 9}
					fill="none"
					stroke-width="4"
					class="pointer-events-none stroke-zinc-200"
				/>
			{:else if i === game.lastDot}
				<circle
					cx={x}
					cy={y}
					r={DOT + 9}
					fill="none"
					stroke-width="3"
					class="pointer-events-none stroke-zinc-600"
				/>
			{/if}
			<circle
				cx={x}
				cy={y}
				r={DOT}
				class="pointer-events-none {open ? 'fill-zinc-300' : 'fill-zinc-600'}"
			/>
			{#if interactive && open}
				<circle
					cx={x}
					cy={y}
					r="34"
					fill="transparent"
					stroke-width="3"
					class="cursor-pointer stroke-transparent outline-none focus-visible:stroke-zinc-200"
					data-drag
					role="button"
					tabindex="0"
					aria-label="Dot {i + 1}, {left[i]} {left[i] === 1 ? 'line' : 'lines'} left"
					onpointerdown={(e) => onDown(e, i)}
					onkeydown={(e) => {
						if (e.key !== 'Enter' && e.key !== ' ') return;
						e.preventDefault();
						pending = null;
						connect(i);
					}}
				/>
			{/if}
		{/each}
	</svg>
</div>

{#if side !== null}
	<MoveHint>
		{#if interactive}
			{#if pending}
				Slide the new dot along the line, then place it.
			{:else if crossed}
				Lines cannot cross or touch.
			{:else if problem}
				{problem}
			{:else if armed !== null}
				Tap the dot to join it with, or tap it again for a loop.
			{:else if from === null}
				Draw a line from dot to dot, or tap two dots.
			{/if}
		{/if}
	</MoveHint>
	<div class="mt-2 flex justify-center gap-2 {pending ? '' : 'invisible'}">
		<button
			type="button"
			class="cursor-pointer border-1 border-zinc-700 bg-zinc-800 px-4 py-1.5 text-sm text-zinc-200 hover:border-blue-400"
			onclick={place}>Place</button
		>
		<button
			type="button"
			class="cursor-pointer border-1 border-zinc-700 bg-zinc-900 px-4 py-1.5 text-sm text-zinc-400 hover:border-zinc-500"
			onclick={clear}>Take back</button
		>
	</div>
{/if}
