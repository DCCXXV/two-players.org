import View from './View.svelte';
import { defineGame, grid, inRange, other, type BaseState } from '../types';

export type Orientation = 'h' | 'v';

export interface CramMove {
	row: number;
	col: number;
	orientation: Orientation;
}

export interface CramState extends BaseState {
	board: string[][];
}

export const CRAM_SIZE = 7;
export const CRAM_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export function fits(board: string[][], { row, col, orientation }: CramMove) {
	const row2 = orientation === 'v' ? row + 1 : row;
	const col2 = orientation === 'h' ? col + 1 : col;
	return (
		inRange(row, CRAM_SIZE) &&
		inRange(col, CRAM_SIZE) &&
		inRange(row2, CRAM_SIZE) &&
		inRange(col2, CRAM_SIZE) &&
		board[row][col] === '' &&
		board[row2][col2] === ''
	);
}

function hasMove(board: string[][]) {
	for (let row = 0; row < CRAM_SIZE; row++) {
		for (let col = 0; col < CRAM_SIZE; col++) {
			if (
				fits(board, { row, col, orientation: 'h' }) ||
				fits(board, { row, col, orientation: 'v' })
			)
				return true;
		}
	}
	return false;
}

export default defineGame<CramState, CramMove>({
	symbols: CRAM_SYMBOLS,
	View,
	rules: {
		initial: () => ({
			board: grid(CRAM_SIZE, CRAM_SIZE, ''),
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, move) {
			if (move.orientation !== 'h' && move.orientation !== 'v') return null;
			if (!fits(state.board, move)) return null;
			const symbol = CRAM_SYMBOLS[side];
			const board = state.board.map((r) => [...r]);
			board[move.row][move.col] = symbol;
			board[move.orientation === 'v' ? move.row + 1 : move.row][
				move.orientation === 'h' ? move.col + 1 : move.col
			] = symbol;
			return { board, winner: hasMove(board) ? '' : symbol, currentTurn: other(side) };
		}
	}
});
