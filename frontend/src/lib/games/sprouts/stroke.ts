import {
	DOT_GAP,
	MARGIN,
	MAX_POINTS,
	SPROUTS_SIZE,
	canHoldDot,
	canJoin,
	isClear,
	isLegalLine,
	samePoint,
	type Drawing,
	type Line,
	type Point
} from './geometry';

const END_GAP = 12;
const VERTEX_SPACING = 14;
const CELL = 10;
const NODES = SPROUTS_SIZE / CELL + 1;
const ROUTE_CLEARANCE = 7.5;
const EXIT_RADIUS = 60;
const EXIT_PENALTY = 200;

const distance = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1]);

function segmentDistance(p: Point, a: Point, b: Point): number {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1);
	const clamped = Math.max(0, Math.min(1, t));
	return distance(p, [a[0] + clamped * dx, a[1] + clamped * dy]);
}

function simplify(points: Point[], tolerance: number): Point[] {
	if (points.length < 3) return points;
	const first = points[0];
	const last = points[points.length - 1];
	let worst = 0;
	let index = 0;
	for (let i = 1; i < points.length - 1; i++) {
		const d = segmentDistance(points[i], first, last);
		if (d > worst) {
			worst = d;
			index = i;
		}
	}
	if (worst <= tolerance) return [first, last];
	return [
		...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
		...simplify(points.slice(index), tolerance)
	];
}

function smooth(points: Point[], passes: number): Point[] {
	let result = points;
	for (let pass = 0; pass < passes; pass++) {
		result = result.map((p, i, all): Point => {
			if (i === 0 || i === all.length - 1) return p;
			const [a, b] = [all[i - 1], all[i + 1]];
			return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
		});
	}
	return result;
}

function subdivide(points: Point[]): Point[] {
	const total = points.slice(1).reduce((sum, p, i) => sum + distance(points[i], p), 0);
	const spacing = Math.max(VERTEX_SPACING, total / 32);
	const result: Point[] = [points[0]];
	for (let i = 1; i < points.length; i++) {
		const [a, b] = [points[i - 1], points[i]];
		const parts = Math.max(1, Math.ceil(distance(a, b) / spacing));
		for (let k = 1; k < parts; k++) {
			result.push([a[0] + ((b[0] - a[0]) * k) / parts, a[1] + ((b[1] - a[1]) * k) / parts]);
		}
		result.push(b);
	}
	return result;
}

const toBoard = (value: number) =>
	Math.max(MARGIN, Math.min(SPROUTS_SIZE - MARGIN, Math.round(value)));

export function finishStroke(
	drawing: Drawing,
	from: number,
	to: number,
	stroke: Point[]
): Line | null {
	const start = drawing.dots[from];
	const end = drawing.dots[to];
	let first = 0;
	let last = stroke.length;
	while (first < last && distance(stroke[first], start) < END_GAP) first++;
	while (last > first && distance(stroke[last - 1], end) < END_GAP) last--;
	const path: Point[] = [start, ...stroke.slice(first, last), end];
	if (from === to && path.length < 4) return null;

	for (const tolerance of [1.5, 0.5, 0, 3, 6]) {
		const middle = Math.floor(path.length / 2);
		const base =
			from === to
				? [
						...simplify(path.slice(0, middle + 1), tolerance).slice(0, -1),
						...simplify(path.slice(middle), tolerance)
					]
				: simplify(path, tolerance);
		const points = subdivide(base)
			.slice(1, -1)
			.map(([x, y]): Point => [toBoard(x), toBoard(y)])
			.filter((p, i, all) => i === 0 || !samePoint(p, all[i - 1]));
		if (points.length > MAX_POINTS) continue;
		const line = { from, to, points };
		if (isLegalLine(drawing, line) && dotChoices(drawing, line).length > 0) return line;
	}
	const points = path.slice(1, -1).map(([x, y]): Point => [toBoard(x), toBoard(y)]);
	const line = { from, to, points };
	return isLegalLine(drawing, line) && dotChoices(drawing, line).length > 0 ? line : null;
}

export function finishDrawing(
	drawing: Drawing,
	from: number,
	to: number,
	stroke: Point[]
): Line | null {
	const whole = [drawing.dots[from], ...stroke, drawing.dots[to]];
	return (
		finishStroke(drawing, from, to, smooth(whole, 6).slice(1, -1)) ??
		finishStroke(drawing, from, to, stroke)
	);
}

export function dotChoices({ dots }: Drawing, { points }: Line): number[] {
	return points.map((_, i) => i).filter((i) => canHoldDot(dots, points[i]));
}

export function middleChoice(drawing: Drawing, line: Line): number {
	const middle = (line.points.length - 1) / 2;
	return dotChoices(drawing, line).reduce((best, i) =>
		Math.abs(i - middle) < Math.abs(best - middle) ? i : best
	);
}

function loopAt(drawing: Drawing, index: number): Line | null {
	const [x, y] = drawing.dots[index];
	for (const radius of [60, 45, 34, 26, 20]) {
		for (let turn = 0; turn < 24; turn++) {
			const angle = (turn * Math.PI) / 12;
			const cx = x + Math.cos(angle) * radius;
			const cy = y + Math.sin(angle) * radius;
			const loop = Array.from({ length: 15 }, (_, i): Point => {
				const a = angle + Math.PI + ((i + 1) * Math.PI) / 8;
				return [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius];
			});
			if (loop.some((p) => p.some((v) => v < MARGIN || v > SPROUTS_SIZE - MARGIN))) continue;
			const line = finishStroke(drawing, index, index, loop);
			if (line) return line;
		}
	}
	return null;
}

export function route(drawing: Drawing, from: number, to: number): Line | null {
	const { dots, arcs } = drawing;
	if (!canJoin(arcs, from, to)) return null;
	if (from === to) return loopAt(drawing, from);

	const clearance = new Float64Array(NODES * NODES);
	for (let row = 0; row < NODES; row++) {
		for (let col = 0; col < NODES; col++) {
			const p: Point = [col * CELL, row * CELL];
			let nearest = Math.min(p[0], p[1], SPROUTS_SIZE - p[0], SPROUTS_SIZE - p[1]) - MARGIN;
			nearest = nearest < 0 ? 0 : nearest + ROUTE_CLEARANCE;
			for (const { points } of arcs) {
				for (let i = 0; i + 1 < points.length; i++) {
					nearest = Math.min(nearest, segmentDistance(p, points[i], points[i + 1]));
				}
			}
			dots.forEach((other, d) => {
				if (d !== from && d !== to) nearest = Math.min(nearest, distance(p, other) - 6);
			});
			clearance[row * NODES + col] = nearest;
		}
	}

	const point = (node: number): Point => [(node % NODES) * CELL, Math.floor(node / NODES) * CELL];
	const exits = (index: number) => {
		const angleTo = (p: Point) => Math.atan2(p[1] - dots[index][1], p[0] - dots[index][0]);
		const taken = arcs.flatMap(({ a, b, points }) => [
			...(a === index ? [angleTo(points[1])] : []),
			...(b === index ? [angleTo(points[points.length - 2])] : [])
		]);
		const found = new Map<number, number>();
		for (let node = 0; node < clearance.length; node++) {
			const d = distance(point(node), dots[index]);
			if (d <= END_GAP || d > EXIT_RADIUS || clearance[node] < ROUTE_CLEARANCE) continue;
			if (isClear(drawing, [dots[index], point(node)], index, index)) {
				const angle = angleTo(point(node));
				const gap = Math.min(
					Math.PI,
					...taken.map((other) =>
						Math.abs(Math.atan2(Math.sin(angle - other), Math.cos(angle - other)))
					)
				);
				found.set(node, d + EXIT_PENALTY * (1 - gap / Math.PI) ** 2);
			}
		}
		return found;
	};

	const ends = exits(to);
	const cost = new Float64Array(clearance.length).fill(Infinity);
	const parent = new Int32Array(clearance.length).fill(-1);
	const heap: [number, number][] = [];
	const push = (entry: [number, number]) => {
		let i = heap.push(entry) - 1;
		while (i > 0 && heap[(i - 1) >> 1][0] > heap[i][0]) {
			const up = (i - 1) >> 1;
			[heap[i], heap[up]] = [heap[up], heap[i]];
			i = up;
		}
	};
	const pop = () => {
		const top = heap[0];
		const tail = heap.pop()!;
		if (heap.length > 0) {
			heap[0] = tail;
			let i = 0;
			for (;;) {
				let least = i;
				for (const child of [2 * i + 1, 2 * i + 2]) {
					if (child < heap.length && heap[child][0] < heap[least][0]) least = child;
				}
				if (least === i) break;
				[heap[i], heap[least]] = [heap[least], heap[i]];
				i = least;
			}
		}
		return top;
	};

	for (const [node, d] of exits(from)) {
		cost[node] = d;
		push([d, node]);
	}
	let goal = -1;
	let goalCost = Infinity;
	while (heap.length > 0) {
		const [total, node] = pop();
		if (total > cost[node]) continue;
		if (total >= goalCost) break;
		const exit = ends.get(node);
		if (exit !== undefined && total + exit < goalCost) {
			goalCost = total + exit;
			goal = node;
		}
		const row = Math.floor(node / NODES);
		const col = node % NODES;
		for (let dr = -1; dr <= 1; dr++) {
			for (let dc = -1; dc <= 1; dc++) {
				const r = row + dr;
				const c = col + dc;
				if ((dr === 0 && dc === 0) || r < 0 || c < 0 || r >= NODES || c >= NODES) continue;
				const next = r * NODES + c;
				if (clearance[next] < ROUTE_CLEARANCE) continue;
				const crowding = 1 + 30 / clearance[next];
				const through = total + CELL * Math.hypot(dr, dc) * crowding;
				if (through < cost[next]) {
					cost[next] = through;
					parent[next] = node;
					push([through, next]);
				}
			}
		}
	}
	if (goal < 0) return null;

	const path: Point[] = [];
	for (let node = goal; node >= 0; node = parent[node]) path.unshift(point(node));
	const whole = [dots[from], ...path, dots[to]];
	for (const passes of [60, 20, 6, 0]) {
		const line = finishStroke(drawing, from, to, smooth(whole, passes).slice(1, -1));
		if (line) return line;
	}
	if (distance(dots[from], dots[to]) < DOT_GAP * 3) return bulge(drawing, from, to);
	return null;
}

function bulge(drawing: Drawing, from: number, to: number): Line | null {
	const [a, b] = [drawing.dots[from], drawing.dots[to]];
	const length = distance(a, b);
	const [nx, ny] = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
	for (const height of [20, -20, 30, -30, 40, -40, 60, -60, 90, -90]) {
		const arc = Array.from({ length: 9 }, (_, i): Point => {
			const t = (i + 1) / 10;
			const lift = height * Math.sin(Math.PI * t);
			return [a[0] + (b[0] - a[0]) * t + nx * lift, a[1] + (b[1] - a[1]) * t + ny * lift];
		});
		const line = finishStroke(drawing, from, to, arc);
		if (line) return line;
	}
	return null;
}
