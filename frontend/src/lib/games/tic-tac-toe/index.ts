import View from './View.svelte';
import { DRAW, defineGame, inRange, other, type BaseState } from '../types';

export interface TicTacToeState extends BaseState {
	board: ('X' | 'O' | '')[];
}

export interface TicTacToeMove {
	cellIndex: number;
}

const SYMBOLS: ['X', 'O'] = ['X', 'O'];

const LINES = [
	[0, 1, 2],
	[3, 4, 5],
	[6, 7, 8],
	[0, 3, 6],
	[1, 4, 7],
	[2, 5, 8],
	[0, 4, 8],
	[2, 4, 6]
];

export default defineGame<TicTacToeState, TicTacToeMove>({
	symbols: SYMBOLS,
	View,
	rules: {
		initial: () => ({ board: Array(9).fill(''), currentTurn: 0, winner: '' }),
		play(state, side, { cellIndex }) {
			if (!inRange(cellIndex, 9) || state.board[cellIndex] !== '') return null;
			const symbol = SYMBOLS[side];
			const board = [...state.board];
			board[cellIndex] = symbol;
			const won = LINES.some((line) => line.every((i) => board[i] === symbol));
			const winner = won ? symbol : board.every((c) => c !== '') ? DRAW : '';
			return { board, winner, currentTurn: other(side) };
		}
	}
});
