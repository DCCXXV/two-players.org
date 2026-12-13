import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { defineGame, inRange, other, type BaseState, type Side } from '../types';

export interface ToadsState extends BaseState {
	board: string[];
	lastMove: { from: number; to: number } | null;
}

export interface ToadsMove {
	cell: number;
}

export const TOADS_CELLS = 14;
export const TOADS_PIECES = 5;
export const TOADS_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];
export const TOADS_DIRECTION: [number, number] = [1, -1];

export function destination(board: string[], side: Side, cell: number): number | null {
	if (!inRange(cell, TOADS_CELLS) || board[cell] !== TOADS_SYMBOLS[side]) return null;
	const step = cell + TOADS_DIRECTION[side];
	if (!inRange(step, TOADS_CELLS)) return null;
	if (board[step] === '') return step;
	const jump = step + TOADS_DIRECTION[side];
	if (
		board[step] === TOADS_SYMBOLS[other(side)] &&
		inRange(jump, TOADS_CELLS) &&
		board[jump] === ''
	) {
		return jump;
	}
	return null;
}

export const movableCells = (board: string[], side: Side) =>
	board.flatMap((_, cell) => (destination(board, side, cell) === null ? [] : [cell]));

export default defineGame<ToadsState, ToadsMove>({
	symbols: TOADS_SYMBOLS,
	View,
	Marker: ShapeMarker,
	wide: true,
	rules: {
		initial: () => ({
			board: Array.from({ length: TOADS_CELLS }, (_, cell) =>
				cell < TOADS_PIECES
					? TOADS_SYMBOLS[0]
					: cell >= TOADS_CELLS - TOADS_PIECES
						? TOADS_SYMBOLS[1]
						: ''
			),
			lastMove: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { cell }) {
			const to = destination(state.board, side, cell);
			if (to === null) return null;
			const board = [...state.board];
			board[to] = board[cell];
			board[cell] = '';
			const winner = movableCells(board, other(side)).length === 0 ? TOADS_SYMBOLS[side] : '';
			return { board, lastMove: { from: cell, to }, winner, currentTurn: other(side) };
		}
	}
});
