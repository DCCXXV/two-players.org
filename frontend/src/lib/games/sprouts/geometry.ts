import type { Side } from '../types';

export type Point = [number, number];

export interface Arc {
	a: number;
	b: number;
	points: Point[];
	side: Side;
}

export interface Drawing {
	dots: Point[];
	arcs: Arc[];
}

export interface Line {
	from: number;
	to: number;
	points: Point[];
}

export const SPROUTS_SIZE = 1000;
export const MARGIN = 20;
export const MAX_POINTS = 64;
export const MAX_LIVES = 3;
export const DOT_CLEARANCE = 10;
export const DOT_GAP = 30;

export const samePoint = (p: Point, q: Point) => p[0] === q[0] && p[1] === q[1];

export const cross = (o: Point, p: Point, q: Point) =>
	(p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);

const dot = (o: Point, p: Point, q: Point) =>
	(p[0] - o[0]) * (q[0] - o[0]) + (p[1] - o[1]) * (q[1] - o[1]);

const inBox = (p: Point, q: Point, r: Point) =>
	Math.min(p[0], q[0]) <= r[0] &&
	r[0] <= Math.max(p[0], q[0]) &&
	Math.min(p[1], q[1]) <= r[1] &&
	r[1] <= Math.max(p[1], q[1]);

export function segmentsTouch(p: Point, q: Point, r: Point, s: Point): boolean {
	if (
		Math.max(p[0], q[0]) < Math.min(r[0], s[0]) ||
		Math.max(r[0], s[0]) < Math.min(p[0], q[0]) ||
		Math.max(p[1], q[1]) < Math.min(r[1], s[1]) ||
		Math.max(r[1], s[1]) < Math.min(p[1], q[1])
	) {
		return false;
	}
	const a = Math.sign(cross(p, q, r));
	const b = Math.sign(cross(p, q, s));
	const c = Math.sign(cross(r, s, p));
	const d = Math.sign(cross(r, s, q));
	if (a * b < 0 && c * d < 0) return true;
	return (
		(a === 0 && inBox(p, q, r)) ||
		(b === 0 && inBox(p, q, s)) ||
		(c === 0 && inBox(r, s, p)) ||
		(d === 0 && inBox(r, s, q))
	);
}

export const sameDirection = (o: Point, p: Point, q: Point) =>
	cross(o, p, q) === 0 && dot(o, p, q) > 0;

export function nearSegment(point: Point, p: Point, q: Point, distance: number): boolean {
	const length = dot(p, q, q);
	const along = dot(p, q, point);
	const limit = distance * distance;
	if (along <= 0) return dot(point, p, p) < limit;
	if (along >= length) return dot(point, q, q) < limit;
	const area = cross(p, q, point);
	return area * area < limit * length;
}

export function lives(arcs: Arc[], index: number): number {
	let used = 0;
	for (const { a, b } of arcs) {
		if (a === index) used++;
		if (b === index) used++;
	}
	return MAX_LIVES - used;
}

export function canJoin(arcs: Arc[], from: number, to: number): boolean {
	if (from === to) return lives(arcs, from) >= 2;
	return lives(arcs, from) >= 1 && lives(arcs, to) >= 1;
}

export function isClear({ dots, arcs }: Drawing, path: Point[], from: number, to: number) {
	const last = path.length - 2;
	for (let i = 0; i <= last; i++) {
		const p = path[i];
		const q = path[i + 1];
		if (samePoint(p, q)) return false;
		for (let j = i + 1; j <= last; j++) {
			if (j === i + 1) {
				if (sameDirection(q, p, path[j + 1])) return false;
			} else if (i === 0 && j === last && samePoint(p, path[j + 1])) {
				if (sameDirection(p, q, path[j])) return false;
			} else if (segmentsTouch(p, q, path[j], path[j + 1])) {
				return false;
			}
		}
		for (let d = 0; d < dots.length; d++) {
			if (d !== from && d !== to && nearSegment(dots[d], p, q, DOT_CLEARANCE)) return false;
		}
		const ends: [Point, Point][] = [];
		if (i === 0) ends.push([p, q]);
		if (i === last && samePoint(q, dots[to])) ends.push([q, p]);
		for (const { points } of arcs) {
			for (let k = 0; k + 1 < points.length; k++) {
				const r = points[k];
				const s = points[k + 1];
				const shared = ends.find(([end]) => samePoint(end, r) || samePoint(end, s));
				if (shared) {
					const [end, away] = shared;
					if (sameDirection(end, away, samePoint(end, r) ? s : r)) return false;
				} else if (segmentsTouch(p, q, r, s)) {
					return false;
				}
			}
		}
	}
	return true;
}

const validCoordinate = (value: number) =>
	Number.isInteger(value) && value >= MARGIN && value <= SPROUTS_SIZE - MARGIN;

export function isLegalLine(drawing: Drawing, { from, to, points }: Line): boolean {
	const { dots, arcs } = drawing;
	if (!dots[from] || !dots[to] || !canJoin(arcs, from, to)) return false;
	if (points.length < 1 || points.length > MAX_POINTS) return false;
	if (!points.every(([x, y]) => validCoordinate(x) && validCoordinate(y))) return false;
	return isClear(drawing, [dots[from], ...points, dots[to]], from, to);
}

export function canHoldDot(dots: Point[], point: Point): boolean {
	return dots.every((other) => dot(point, other, other) >= DOT_GAP * DOT_GAP);
}

const halfPlane = (o: Point, p: Point) => (p[1] > o[1] || (p[1] === o[1] && p[0] > o[0]) ? 0 : 1);

export function compareAngle(o: Point, p: Point, q: Point): number {
	const half = halfPlane(o, p) - halfPlane(o, q);
	return half !== 0 ? half : -Math.sign(cross(o, p, q));
}

interface Cycle {
	component: number;
	area: number;
	points: Point[];
	dots: Set<number>;
}

function contains(points: Point[], [x, y]: Point): boolean {
	let inside = false;
	for (let i = 0; i < points.length; i++) {
		const p = points[i];
		const q = points[(i + 1) % points.length];
		if (p[1] > y === q[1] > y) continue;
		const side = cross(p, q, [x, y]);
		if (q[1] > p[1] ? side > 0 : side < 0) inside = !inside;
	}
	return inside;
}

export function regions({ dots, arcs }: Drawing): Set<number>[] {
	const component = dots.map((_, i) => i);
	const find = (i: number): number => (component[i] === i ? i : find(component[i]));
	for (const { a, b } of arcs) component[find(a)] = find(b);

	const tail = (h: number) => (h % 2 === 0 ? arcs[h >> 1].a : arcs[h >> 1].b);
	const next = (h: number) => {
		const { points } = arcs[h >> 1];
		return h % 2 === 0 ? points[1] : points[points.length - 2];
	};
	const around = dots.map((_, d) =>
		arcs
			.flatMap((_, i) => [2 * i, 2 * i + 1])
			.filter((h) => tail(h) === d)
			.sort((g, h) => compareAngle(dots[d], next(g), next(h)))
	);

	const cycles: Cycle[] = [];
	const visited = new Set<number>();
	for (let start = 0; start < arcs.length * 2; start++) {
		if (visited.has(start)) continue;
		const cycle: Cycle = {
			component: find(tail(start)),
			area: 0,
			points: [],
			dots: new Set()
		};
		let h = start;
		while (!visited.has(h)) {
			visited.add(h);
			cycle.dots.add(tail(h));
			const { points } = arcs[h >> 1];
			const ordered = h % 2 === 0 ? points : [...points].reverse();
			cycle.points.push(...ordered.slice(0, -1));
			const twin = h ^ 1;
			const ring = around[tail(twin)];
			h = ring[(ring.indexOf(twin) + ring.length - 1) % ring.length];
		}
		cycle.points.forEach((p, i) => {
			const q = cycle.points[(i + 1) % cycle.points.length];
			cycle.area += p[0] * q[1] - p[1] * q[0];
		});
		cycles.push(cycle);
	}

	const outer = new Map<number, Cycle>();
	for (const cycle of cycles) {
		const current = outer.get(cycle.component);
		if (!current || cycle.area < current.area) outer.set(cycle.component, cycle);
	}

	const unbounded = new Set<number>();
	const bounded = cycles.filter((cycle) => outer.get(cycle.component) !== cycle);
	const enclosing = (id: number, point: Point) =>
		bounded
			.filter((cycle) => cycle.component !== id && contains(cycle.points, point))
			.sort((a, b) => a.area - b.area)[0]?.dots ?? unbounded;

	const merges: [Set<number>, Set<number>][] = [];
	for (const [id, cycle] of outer) merges.push([enclosing(id, cycle.points[0]), cycle.dots]);
	dots.forEach((point, d) => {
		if (around[d].length === 0) merges.push([enclosing(find(d), point), new Set([d])]);
	});
	for (const [region, members] of merges) members.forEach((d) => region.add(d));
	return [unbounded, ...bounded.map((cycle) => cycle.dots)];
}

export function hasMove(drawing: Drawing): boolean {
	const left = drawing.dots.map((_, i) => lives(drawing.arcs, i));
	if (left.some((count) => count >= 2)) return true;
	return regions(drawing).some((region) => [...region].filter((d) => left[d] === 1).length >= 2);
}
