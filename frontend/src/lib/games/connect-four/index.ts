import View from './View.svelte';
import Marker from './Marker.svelte';
import { DRAW, defineGame, grid, inRange, other, type BaseState } from '../types';

export type ConnectFourPiece = 'R' | 'B';

export interface ConnectFourState extends BaseState {
	board: (ConnectFourPiece | '')[][];
	winningCells: [number, number][] | null;
}

export interface ConnectFourMove {
	column: number;
}

const ROWS = 6;
const COLS = 7;
export const CONNECT_FOUR_SYMBOLS: [ConnectFourPiece, ConnectFourPiece] = ['R', 'B'];

const DIRECTIONS = [
	[0, 1],
	[1, 0],
	[1, 1],
	[1, -1]
];

function winningLine(board: ConnectFourState['board'], row: number, col: number) {
	const symbol = board[row][col];
	for (const [dr, dc] of DIRECTIONS) {
		const line: [number, number][] = [[row, col]];
		for (const sign of [1, -1]) {
			let r = row + dr * sign;
			let c = col + dc * sign;
			while (board[r]?.[c] === symbol) {
				line.push([r, c]);
				r += dr * sign;
				c += dc * sign;
			}
		}
		if (line.length >= 4) return line;
	}
	return null;
}

export default defineGame<ConnectFourState, ConnectFourMove>({
	symbols: CONNECT_FOUR_SYMBOLS,
	View,
	Marker,
	rules: {
		initial: () => ({
			board: grid(ROWS, COLS, ''),
			winningCells: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { column }) {
			if (!inRange(column, COLS)) return null;
			const row = state.board.findLastIndex((r) => r[column] === '');
			if (row === -1) return null;
			const symbol = CONNECT_FOUR_SYMBOLS[side];
			const board = state.board.map((r) => [...r]);
			board[row][column] = symbol;
			const winningCells = winningLine(board, row, column);
			const full = board.every((r) => r.every((c) => c !== ''));
			const winner = winningCells ? symbol : full ? DRAW : '';
			return { board, winningCells, winner, currentTurn: other(side) };
		}
	}
});
