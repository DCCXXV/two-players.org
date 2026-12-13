import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { defineGame, inRange, other, type BaseState, type Side } from '../types';

export type Square = [number, number];

export interface ClobberMove {
	from: Square;
	to: Square;
}

export interface ClobberState extends BaseState {
	board: string[][];
	lastMove: ClobberMove | null;
}

export const CLOBBER_ROWS = 5;
export const CLOBBER_COLS = 6;
export const CLOBBER_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

const ORTHOGONAL = [
	[-1, 0],
	[1, 0],
	[0, -1],
	[0, 1]
];

export function captures(board: string[][], side: Side, [r, c]: Square): Square[] {
	if (board[r]?.[c] !== CLOBBER_SYMBOLS[side]) return [];
	const enemy = CLOBBER_SYMBOLS[other(side)];
	return ORTHOGONAL.map(([dr, dc]): Square => [r + dr, c + dc]).filter(
		([nr, nc]) => board[nr]?.[nc] === enemy
	);
}

function canMove(board: string[][], side: Side) {
	return board.some((row, r) => row.some((_, c) => captures(board, side, [r, c]).length > 0));
}

export default defineGame<ClobberState, ClobberMove>({
	symbols: CLOBBER_SYMBOLS,
	View,
	Marker: ShapeMarker,
	rules: {
		initial: () => ({
			board: Array.from({ length: CLOBBER_ROWS }, (_, r) =>
				Array.from({ length: CLOBBER_COLS }, (_, c) => CLOBBER_SYMBOLS[(r + c) % 2])
			),
			lastMove: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { from, to }) {
			if (!inRange(from[0], CLOBBER_ROWS) || !inRange(from[1], CLOBBER_COLS)) return null;
			if (!captures(state.board, side, from).some(([r, c]) => r === to[0] && c === to[1])) {
				return null;
			}
			const board = state.board.map((row) => [...row]);
			board[from[0]][from[1]] = '';
			board[to[0]][to[1]] = CLOBBER_SYMBOLS[side];
			const winner = canMove(board, other(side)) ? '' : CLOBBER_SYMBOLS[side];
			return { board, lastMove: { from, to }, winner, currentTurn: other(side) };
		}
	}
});
