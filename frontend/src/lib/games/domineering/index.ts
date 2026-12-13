import View from './View.svelte';
import { defineGame, grid, inRange, other, type BaseState } from '../types';

export interface DomineeringState extends BaseState {
	board: string[][];
}

export interface DomineeringMove {
	row: number;
	col: number;
}

const SIZE = 8;
export const DOMINEERING_SYMBOLS: ['H', 'V'] = ['H', 'V'];

function partner(symbol: string, row: number, col: number): [number, number] {
	if (symbol === 'H') return [row, col === SIZE - 1 ? col - 1 : col + 1];
	return [row === SIZE - 1 ? row - 1 : row + 1, col];
}

function hasMove(board: string[][], symbol: string): boolean {
	for (let r = 0; r < SIZE; r++) {
		for (let c = 0; c < SIZE; c++) {
			if (board[r][c] !== '') continue;
			if (symbol === 'H' && c + 1 < SIZE && board[r][c + 1] === '') return true;
			if (symbol === 'V' && r + 1 < SIZE && board[r + 1][c] === '') return true;
		}
	}
	return false;
}

export default defineGame<DomineeringState, DomineeringMove>({
	symbols: DOMINEERING_SYMBOLS,
	View,
	rules: {
		initial: () => ({ board: grid(SIZE, SIZE, ''), currentTurn: 0, winner: '' }),
		play(state, side, { row, col }) {
			if (!inRange(row, SIZE) || !inRange(col, SIZE)) return null;
			const symbol = DOMINEERING_SYMBOLS[side];
			const [row2, col2] = partner(symbol, row, col);
			if (state.board[row][col] !== '' || state.board[row2][col2] !== '') return null;
			const board = state.board.map((r) => [...r]);
			board[row][col] = symbol;
			board[row2][col2] = symbol;
			const winner = hasMove(board, DOMINEERING_SYMBOLS[other(side)]) ? '' : symbol;
			return { board, winner, currentTurn: other(side) };
		}
	}
});
