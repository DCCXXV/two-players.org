import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { defineGame, grid, inRange, other, type BaseState } from '../types';

export type Point = [number, number];

export interface PhutballState extends BaseState {
	men: boolean[][];
	ball: Point;
	lastMove: Point[] | null;
}

export type PhutballMove = { place: Point } | { jumps: Point[] };

export const PHUTBALL_ROWS = 19;
export const PHUTBALL_COLS = 15;
const SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export interface Jump {
	to: Point;
	over: Point[];
}

export const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];

export function jumpsFrom(men: boolean[][], [row, col]: Point): Jump[] {
	if (!inRange(row, PHUTBALL_ROWS)) return [];
	const jumps: Jump[] = [];
	for (let dr = -1; dr <= 1; dr++) {
		for (let dc = -1; dc <= 1; dc++) {
			if (dr === 0 && dc === 0) continue;
			const over: Point[] = [];
			let r = row + dr;
			let c = col + dc;
			while (men[r]?.[c]) {
				over.push([r, c]);
				r += dr;
				c += dc;
			}
			if (over.length > 0 && inRange(c, PHUTBALL_COLS)) jumps.push({ to: [r, c], over });
		}
	}
	return jumps;
}

export function follow(men: boolean[][], ball: Point, jumps: Point[]) {
	let current = { men, ball };
	for (const to of jumps) {
		const jump = jumpsFrom(current.men, current.ball).find((j) => same(j.to, to));
		if (!jump) return null;
		const next = current.men.map((row) => [...row]);
		for (const [r, c] of jump.over) next[r][c] = false;
		current = { men: next, ball: to };
	}
	return current;
}

export default defineGame<PhutballState, PhutballMove>({
	symbols: SYMBOLS,
	View,
	Marker: ShapeMarker,
	rules: {
		initial: () => ({
			men: grid(PHUTBALL_ROWS, PHUTBALL_COLS, false),
			ball: [(PHUTBALL_ROWS - 1) / 2, (PHUTBALL_COLS - 1) / 2],
			lastMove: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, move) {
			if ('place' in move) {
				const [r, c] = move.place;
				if (!inRange(r, PHUTBALL_ROWS) || !inRange(c, PHUTBALL_COLS)) return null;
				if (state.men[r][c] || same(state.ball, move.place)) return null;
				const men = state.men.map((row) => [...row]);
				men[r][c] = true;
				return { ...state, men, lastMove: [move.place], currentTurn: other(side) };
			}
			if (move.jumps.length === 0) return null;
			const result = follow(state.men, state.ball, move.jumps);
			if (!result) return null;
			let winner = '';
			if (result.ball[0] <= 0) winner = SYMBOLS[0];
			else if (result.ball[0] >= PHUTBALL_ROWS - 1) winner = SYMBOLS[1];
			return {
				...result,
				lastMove: [state.ball, ...move.jumps],
				winner,
				currentTurn: other(side)
			};
		}
	}
});
