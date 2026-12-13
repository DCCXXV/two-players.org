import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { DRAW, defineGame, inRange, other, type BaseState, type Side } from '../types';

export interface OwareState extends BaseState {
	pits: number[];
	stores: [number, number];
	lastMove: number | null;
	captured: number[] | null;
	quiet: number;
}

export interface OwareMove {
	pit: number;
}

export const OWARE_PITS = 12;
export const OWARE_SIDE = 6;
export const OWARE_SEEDS = 4;
export const OWARE_HALF = (OWARE_PITS * OWARE_SEEDS) / 2;
export const OWARE_QUIET_DRAW = 100;
export const OWARE_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export const ownerOf = (pit: number): Side => (pit < OWARE_SIDE ? 0 : 1);

const sideTotal = (pits: number[], side: Side) =>
	pits.slice(side * OWARE_SIDE, (side + 1) * OWARE_SIDE).reduce((a, b) => a + b, 0);

export function sow(pits: number[], pit: number): { pits: number[]; captured: number[] } {
	const next = [...pits];
	let seeds = next[pit];
	next[pit] = 0;
	let last = pit;
	while (seeds > 0) {
		last = (last + 1) % OWARE_PITS;
		if (last === pit) continue;
		next[last]++;
		seeds--;
	}
	const mover = ownerOf(pit);
	const captured: number[] = [];
	let sum = 0;
	for (let i = last; ownerOf(i) !== mover && (next[i] === 2 || next[i] === 3); i--) {
		captured.push(i);
		sum += next[i];
		if (i % OWARE_SIDE === 0) break;
	}
	if (captured.length === 0 || sum === sideTotal(next, other(mover))) {
		return { pits: next, captured: [] };
	}
	return { pits: next, captured };
}

export function legal(pits: number[], side: Side, pit: number) {
	if (!inRange(pit, OWARE_PITS) || ownerOf(pit) !== side || pits[pit] === 0) return false;
	if (sideTotal(pits, other(side)) > 0) return true;
	return sideTotal(sow(pits, pit).pits, other(side)) > 0;
}

export const legalPits = (pits: number[], side: Side) =>
	Array.from({ length: OWARE_SIDE }, (_, i) => side * OWARE_SIDE + i).filter((pit) =>
		legal(pits, side, pit)
	);

function collect(state: OwareState): OwareState {
	const stores: [number, number] = [...state.stores];
	state.pits.forEach((seeds, pit) => (stores[ownerOf(pit)] += seeds));
	const winner =
		stores[0] > stores[1] ? OWARE_SYMBOLS[0] : stores[1] > stores[0] ? OWARE_SYMBOLS[1] : DRAW;
	return { ...state, pits: Array(OWARE_PITS).fill(0), stores, winner };
}

export default defineGame<OwareState, OwareMove>({
	symbols: OWARE_SYMBOLS,
	View,
	Marker: ShapeMarker,
	wide: true,
	scores: (state) => state.stores,
	rules: {
		initial: () => ({
			pits: Array(OWARE_PITS).fill(OWARE_SEEDS),
			stores: [0, 0],
			lastMove: null,
			captured: null,
			quiet: 0,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { pit }) {
			if (!legal(state.pits, side, pit)) return null;
			const { pits, captured } = sow(state.pits, pit);
			const stores: [number, number] = [...state.stores];
			for (const i of captured) {
				stores[side] += pits[i];
				pits[i] = 0;
			}
			const next: OwareState = {
				pits,
				stores,
				lastMove: pit,
				captured,
				quiet: captured.length > 0 ? 0 : state.quiet + 1,
				currentTurn: other(side),
				winner: ''
			};
			if (stores[side] > OWARE_HALF) return { ...next, winner: OWARE_SYMBOLS[side] };
			if (legalPits(pits, other(side)).length === 0) return collect(next);
			if (next.quiet >= OWARE_QUIET_DRAW) return collect(next);
			return next;
		}
	}
});
