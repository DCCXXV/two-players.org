import type { Side } from '../types';

export type Random = () => number;

export interface HackenbushPicture {
	nodes: [number, number][];
	edges: [number, number, Side][];
}

interface PlantNode {
	x: number;
	y: number;
	parent: number;
	color: Side;
	children: number[];
}

const MIN_EDGES = 22;
const MAX_EDGES = 28;
const MIN_PER_SIDE = 9;
const ATTEMPTS = 4000;
const WIDTH = 10;
const MARGIN = 0.6;
const PLANT_GAP = 0.55;
const LEVEL = 0.85;
const SPREAD = [0.5, 0.32, 0.2, 0.14, 0.1];

export function seeded(seed: number): Random {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const int = (random: Random, n: number) => Math.floor(random() * n);

function blueEdgeValue(above: number): number {
	let n = 1;
	while (above + n <= 1) n++;
	return (above + n) / 2 ** (n - 1);
}

export function edgeValue(color: Side, above: number): number {
	return color === 0 ? blueEdgeValue(above) : -blueEdgeValue(-above);
}

function plantValue(nodes: PlantNode[], node: number): number {
	return nodes[node].children.reduce(
		(total, child) => total + edgeValue(nodes[child].color, plantValue(nodes, child)),
		0
	);
}

function grow(random: Random, nodes: PlantNode[], parent: number, depth: number, budget: number) {
	if (budget <= 0 || depth >= SPREAD.length) return 0;
	let used = 0;
	const roll = random();
	let branches = 1;
	if (depth > 0 && roll < 0.22) branches = 0;
	else if (roll > 0.72 && depth < 3) branches = 2;
	if (depth === 0) branches = Math.max(branches, 1);
	for (let b = 0; b < branches && used < budget; b++) {
		const offset = branches === 2 ? SPREAD[depth] * (2 * b - 1) : 0;
		const p = nodes[parent];
		nodes.push({ x: p.x + offset, y: p.y + LEVEL, parent, color: 0, children: [] });
		const child = nodes.length - 1;
		nodes[parent].children.push(child);
		used++;
		used += grow(random, nodes, child, depth + 1, budget - used);
	}
	return used;
}

function randomShape(random: Random): PlantNode[][] {
	const target = MIN_EDGES + int(random, MAX_EDGES - MIN_EDGES + 1);
	const plants: PlantNode[][] = [];
	let total = 0;
	while (total < target) {
		const nodes: PlantNode[] = [{ x: 0, y: 0, parent: -1, color: 0, children: [] }];
		total += grow(random, nodes, 0, 0, Math.min(3 + int(random, 5), target - total));
		plants.push(nodes);
	}
	return plants;
}

function colorAndScore(random: Random, plants: PlantNode[][]) {
	let value = 0;
	const counts = [0, 0];
	for (const nodes of plants) {
		for (let i = 1; i < nodes.length; i++) {
			nodes[i].color = int(random, 2) as Side;
			counts[nodes[i].color]++;
		}
		value += plantValue(nodes, 0);
	}
	return { value, counts };
}

const round2 = (value: number) => Math.round(value * 100) / 100;

function layout(plants: PlantNode[][]): HackenbushPicture {
	const extents = plants.map((nodes) => ({
		left: Math.min(0, ...nodes.map((n) => n.x)),
		right: Math.max(0, ...nodes.map((n) => n.x))
	}));
	const total =
		extents.reduce((sum, e) => sum + e.right - e.left, 0) + PLANT_GAP * (plants.length - 1);
	const scale = Math.min(1.6, (WIDTH - 2 * MARGIN) / Math.max(total, 0.001));
	let cursor = (WIDTH - total * scale) / 2;

	const picture: HackenbushPicture = { nodes: [], edges: [] };
	plants.forEach((nodes, p) => {
		const base = picture.nodes.length;
		const shift = cursor - extents[p].left * scale;
		nodes.forEach((n) => picture.nodes.push([round2(shift + n.x * scale), round2(n.y)]));
		for (let i = 1; i < nodes.length; i++) {
			picture.edges.push([base + nodes[i].parent, base + i, nodes[i].color]);
		}
		cursor += (extents[p].right - extents[p].left) * scale + PLANT_GAP * scale;
	});
	return picture;
}

const clone = (plants: PlantNode[][]) =>
	plants.map((nodes) => nodes.map((n) => ({ ...n, children: [...n.children] })));

export function generatePicture(random: Random = Math.random): HackenbushPicture {
	let best: PlantNode[][] | null = null;
	let bestValue = Infinity;
	for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
		const plants = randomShape(random);
		for (let i = 0; i < 20; i++) {
			const { value, counts } = colorAndScore(random, plants);
			if (counts[0] < MIN_PER_SIDE || counts[1] < MIN_PER_SIDE) continue;
			if (Math.abs(value) < bestValue) {
				bestValue = Math.abs(value);
				best = clone(plants);
			}
			if (value === 0) return layout(best!);
		}
	}
	return layout(best!);
}
