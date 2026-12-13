import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { DRAW, defineGame, grid, inRange, other, type BaseState } from '../types';

export type Point = [number, number];

export interface GomokuState extends BaseState {
	board: string[][];
	lastMove: Point | null;
	winningLine: Point[] | null;
	moves: number;
}

export interface GomokuMove {
	row: number;
	col: number;
}

export const GOMOKU_SIZE = 15;
export const GOMOKU_RUN = 5;
export const GOMOKU_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

const DIRECTIONS = [
	[0, 1],
	[1, 0],
	[1, 1],
	[1, -1]
];

function lineThrough(board: string[][], row: number, col: number): Point[] | null {
	const symbol = board[row][col];
	for (const [dr, dc] of DIRECTIONS) {
		const line: Point[] = [[row, col]];
		for (const sign of [-1, 1]) {
			let r = row + sign * dr;
			let c = col + sign * dc;
			while (inRange(r, GOMOKU_SIZE) && inRange(c, GOMOKU_SIZE) && board[r][c] === symbol) {
				line.push([r, c]);
				r += sign * dr;
				c += sign * dc;
			}
		}
		if (line.length >= GOMOKU_RUN) return line;
	}
	return null;
}

export default defineGame<GomokuState, GomokuMove>({
	symbols: GOMOKU_SYMBOLS,
	View,
	Marker: ShapeMarker,
	rules: {
		initial: () => ({
			board: grid(GOMOKU_SIZE, GOMOKU_SIZE, ''),
			lastMove: null,
			winningLine: null,
			moves: 0,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { row, col }) {
			if (!inRange(row, GOMOKU_SIZE) || !inRange(col, GOMOKU_SIZE)) return null;
			if (state.board[row][col] !== '') return null;
			const board = state.board.map((r) => [...r]);
			board[row][col] = GOMOKU_SYMBOLS[side];
			const moves = state.moves + 1;
			const winningLine = lineThrough(board, row, col);
			const winner = winningLine
				? GOMOKU_SYMBOLS[side]
				: moves === GOMOKU_SIZE * GOMOKU_SIZE
					? DRAW
					: '';
			return {
				board,
				lastMove: [row, col],
				winningLine,
				moves,
				winner,
				currentTurn: other(side)
			};
		}
	}
});
