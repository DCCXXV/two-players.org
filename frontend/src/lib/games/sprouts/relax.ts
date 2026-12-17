import {
	DOT_CLEARANCE,
	MARGIN,
	SPROUTS_SIZE,
	compareAngle,
	cross,
	sameDirection,
	segmentsTouch,
	type Drawing,
	type Point
} from './geometry';

const ITERATIONS = 40;
const SPACING = 44;
const MAX_STEP = 6;
const SMOOTHING = 0.25;
const ALONG_RATIO = 0.35;
const JUNCTION_RATIO = 0.5;

interface Segment {
	u: number;
	v: number;
	arc: number;
}

function closest(p: Point, a: Point, b: Point): Point {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
	const clamped = Math.max(0, Math.min(1, t));
	return [a[0] + clamped * dx, a[1] + clamped * dy];
}

const distance = (p: Point, q: Point) => {
	const dx = p[0] - q[0];
	const dy = p[1] - q[1];
	return Math.sqrt(dx * dx + dy * dy);
};

function inTriangle(a: Point, b: Point, c: Point, p: Point): boolean {
	const x = cross(a, b, p);
	const y = cross(b, c, p);
	const z = cross(c, a, p);
	if (x === 0 && y === 0 && z === 0) return false;
	return (x >= 0 && y >= 0 && z >= 0) || (x <= 0 && y <= 0 && z <= 0);
}

function inWedge(apex: Point, p: Point, q: Point, r: Point): boolean {
	const turn = cross(apex, p, q);
	if (turn === 0) return sameDirection(apex, p, r) || sameDirection(apex, q, r);
	const first = cross(apex, p, r);
	const second = cross(apex, r, q);
	return turn > 0 ? first >= 0 && second >= 0 : first <= 0 && second <= 0;
}

function sameOrder(before: Point, after: Point, around: Point[]): boolean {
	const order = (center: Point) => {
		const sorted = around
			.map((_, i) => i)
			.sort((i, j) => compareAngle(center, around[i], around[j]));
		const start = sorted.indexOf(0);
		return [...sorted.slice(start), ...sorted.slice(0, start)].join();
	};
	return order(before) === order(after);
}

export function relax(drawing: Drawing): Drawing {
	const dotCount = drawing.dots.length;
	const vertices: Point[] = drawing.dots.map(([x, y]) => [x, y]);
	const arcOf: number[] = drawing.dots.map(() => -1);
	const neighbors: number[][] = drawing.dots.map(() => []);
	const segments: Segment[] = [];
	const chains = drawing.arcs.map(({ a, b, points }, arc) => {
		const chain = [a];
		for (let i = 1; i < points.length - 1; i++) {
			chain.push(vertices.length);
			vertices.push([points[i][0], points[i][1]]);
			arcOf.push(arc);
			neighbors.push([]);
		}
		chain.push(b);
		for (let i = 0; i + 1 < chain.length; i++) {
			segments.push({ u: chain[i], v: chain[i + 1], arc });
			neighbors[chain[i]].push(chain[i + 1]);
			neighbors[chain[i + 1]].push(chain[i]);
		}
		return chain;
	});

	const along: number[] = vertices.map(() => 0);
	const totals: number[] = chains.map(() => 0);
	const measure = () => {
		chains.forEach((chain, arc) => {
			let total = 0;
			for (let i = 1; i < chain.length; i++) {
				total += distance(vertices[chain[i - 1]], vertices[chain[i]]);
				if (chain[i] >= dotCount) along[chain[i]] = total;
			}
			totals[arc] = total;
		});
	};

	const position = (vertex: number, arc: number) => {
		if (vertex >= dotCount) return [along[vertex]];
		const ends = [];
		if (drawing.arcs[arc].a === vertex) ends.push(0);
		if (drawing.arcs[arc].b === vertex) ends.push(totals[arc]);
		return ends;
	};

	const spacingTo = (vertex: number, { u, v, arc }: Segment) => {
		let limit = SPACING;
		const own = arcOf[vertex];
		if (own === arc || own === -1) {
			for (const p of position(vertex, arc)) {
				for (const q of [...position(u, arc), ...position(v, arc)]) {
					limit = Math.min(limit, ALONG_RATIO * Math.abs(p - q));
				}
			}
		}
		if (own !== -1) {
			const mine = drawing.arcs[own];
			const theirs = drawing.arcs[arc];
			for (const end of [mine.a, mine.b]) {
				const shared = own === arc ? mine.a === mine.b : end === theirs.a || end === theirs.b;
				if (shared) {
					limit = Math.min(limit, JUNCTION_RATIO * distance(vertices[vertex], vertices[end]));
				}
			}
		}
		return limit;
	};

	const force = (vertex: number): Point => {
		const p = vertices[vertex];
		let fx = 0;
		let fy = 0;
		const push = (from: Point, limit: number) => {
			const d = distance(p, from);
			if (d === 0 || d >= limit) return;
			fx += ((p[0] - from[0]) / d) * ((limit - d) / 2);
			fy += ((p[1] - from[1]) / d) * ((limit - d) / 2);
		};
		for (const segment of segments) {
			if (segment.u === vertex || segment.v === vertex) continue;
			const a = vertices[segment.u];
			const b = vertices[segment.v];
			if (
				p[0] < Math.min(a[0], b[0]) - SPACING ||
				p[0] > Math.max(a[0], b[0]) + SPACING ||
				p[1] < Math.min(a[1], b[1]) - SPACING ||
				p[1] > Math.max(a[1], b[1]) + SPACING
			) {
				continue;
			}
			push(closest(p, a, b), spacingTo(vertex, segment));
		}
		const own = arcOf[vertex] === -1 ? null : drawing.arcs[arcOf[vertex]];
		for (let d = 0; d < dotCount; d++) {
			if (d !== vertex && d !== own?.a && d !== own?.b) push(vertices[d], SPACING);
		}
		push([0, p[1]], SPACING);
		push([SPROUTS_SIZE, p[1]], SPACING);
		push([p[0], 0], SPACING);
		push([p[0], SPROUTS_SIZE], SPACING);
		if ((fx !== 0 || fy !== 0) && own) {
			const [a, b] = neighbors[vertex];
			fx += ((vertices[a][0] + vertices[b][0]) / 2 - p[0]) * SMOOTHING;
			fy += ((vertices[a][1] + vertices[b][1]) / 2 - p[1]) * SMOOTHING;
		}
		return [fx, fy];
	};

	const isSafe = (vertex: number, target: Point) => {
		const p = vertices[vertex];
		const around = neighbors[vertex].map((n) => vertices[n]);
		for (let i = 0; i < around.length; i++) {
			for (let j = i + 1; j < around.length; j++) {
				if (sameDirection(target, around[i], around[j])) return false;
			}
		}
		if (around.length > 2 && !sameOrder(p, target, around)) return false;
		for (let d = 0; d < dotCount; d++) {
			if (d === vertex) continue;
			const dot = vertices[d];
			if (neighbors[vertex].length === 0 && distance(target, dot) < DOT_CLEARANCE) return false;
			for (const n of neighbors[vertex]) {
				if (n === d) continue;
				if (inTriangle(p, target, vertices[n], dot)) return false;
				const after = distance(dot, closest(dot, target, vertices[n]));
				if (after < DOT_CLEARANCE && after < distance(dot, closest(dot, p, vertices[n]))) {
					return false;
				}
			}
		}
		for (const { u, v } of segments) {
			if (u === vertex || v === vertex) continue;
			const a = vertices[u];
			const b = vertices[v];
			if (segmentsTouch(p, target, a, b)) return false;
			for (const n of neighbors[vertex]) {
				const anchor = vertices[n];
				if (u === n || v === n) {
					if (inWedge(anchor, p, target, u === n ? b : a)) return false;
				} else if (segmentsTouch(target, anchor, a, b) || inTriangle(p, target, anchor, a)) {
					return false;
				}
			}
		}
		return true;
	};

	for (let iteration = 0; iteration < ITERATIONS; iteration++) {
		measure();
		let moved = false;
		for (let vertex = 0; vertex < vertices.length; vertex++) {
			const [fx, fy] = force(vertex);
			const size = Math.sqrt(fx * fx + fy * fy);
			if (size < 0.5) continue;
			const scale = Math.min(1, MAX_STEP / size);
			const clamp = (value: number) =>
				Math.max(MARGIN, Math.min(SPROUTS_SIZE - MARGIN, Math.floor(value + 0.5)));
			const p = vertices[vertex];
			const target: Point = [clamp(p[0] + fx * scale), clamp(p[1] + fy * scale)];
			if ((target[0] === p[0] && target[1] === p[1]) || !isSafe(vertex, target)) continue;
			vertices[vertex] = target;
			moved = true;
		}
		if (!moved) break;
	}

	return {
		dots: vertices.slice(0, dotCount),
		arcs: drawing.arcs.map((arc, i) => ({ ...arc, points: chains[i].map((v) => vertices[v]) }))
	};
}
