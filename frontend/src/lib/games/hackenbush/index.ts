import View from './View.svelte';
import Marker from './Marker.svelte';
import { defineGame, inRange, other, type BaseState, type Side } from '../types';
import { generatePicture } from './picture';

export interface HackenbushState extends BaseState {
	nodes: [number, number][];
	edges: [number, number, Side][];
	alive: boolean[];
	lastEdge: number;
}

export interface HackenbushMove {
	edge: number;
}

export const HACKENBUSH_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export function cut(
	{ nodes, edges }: Pick<HackenbushState, 'nodes' | 'edges'>,
	alive: boolean[],
	edge: number
): boolean[] {
	const next = [...alive];
	next[edge] = false;
	const grounded = new Set(nodes.map((_, i) => i).filter((i) => nodes[i][1] === 0));
	const queue = [...grounded];
	while (queue.length > 0) {
		const node = queue.shift()!;
		edges.forEach(([a, b], i) => {
			if (!next[i]) return;
			for (const [from, to] of [
				[a, b],
				[b, a]
			]) {
				if (from === node && !grounded.has(to)) {
					grounded.add(to);
					queue.push(to);
				}
			}
		});
	}
	return next.map((value, i) => value && (grounded.has(edges[i][0]) || grounded.has(edges[i][1])));
}

export default defineGame<HackenbushState, HackenbushMove>({
	symbols: HACKENBUSH_SYMBOLS,
	View,
	Marker,
	wide: true,
	rules: {
		initial: (random) => {
			const { nodes, edges } = generatePicture(random);
			return {
				nodes,
				edges,
				alive: edges.map(() => true),
				lastEdge: -1,
				currentTurn: 0,
				winner: ''
			};
		},
		play(state, side, { edge }) {
			if (
				!inRange(edge, state.edges.length) ||
				!state.alive[edge] ||
				state.edges[edge][2] !== side
			) {
				return null;
			}
			const alive = cut(state, state.alive, edge);
			const opponentLeft = state.edges.some(([, , owner], i) => alive[i] && owner === other(side));
			return {
				...state,
				alive,
				lastEdge: edge,
				winner: opponentLeft ? '' : HACKENBUSH_SYMBOLS[side],
				currentTurn: other(side)
			};
		}
	}
});
