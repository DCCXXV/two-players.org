import ViewSnort from './ViewSnort.svelte';
import ViewCol from './ViewCol.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { defineGame, grid, inRange, other, type BaseState, type Side } from '../types';

export interface ColoringState extends BaseState {
	board: string[][];
}

export interface ColoringMove {
	row: number;
	col: number;
}

export const COLORING_ROWS = 6;
export const COLORING_COLS = 7;
export const COLORING_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

const ORTHOGONAL = [
	[-1, 0],
	[1, 0],
	[0, -1],
	[0, 1]
];

export function legal(board: string[][], side: Side, row: number, col: number, avoidOwn: boolean) {
	if (board[row]?.[col] !== '') return false;
	const forbidden = COLORING_SYMBOLS[avoidOwn ? side : other(side)];
	return ORTHOGONAL.every(([dr, dc]) => board[row + dr]?.[col + dc] !== forbidden);
}

function hasMove(board: string[][], side: Side, avoidOwn: boolean) {
	return board.some((row, r) => row.some((_, c) => legal(board, side, r, c, avoidOwn)));
}

export function coloringGame(avoidOwn: boolean) {
	return defineGame<ColoringState, ColoringMove>({
		symbols: COLORING_SYMBOLS,
		View: avoidOwn ? ViewCol : ViewSnort,
		Marker: ShapeMarker,
		rules: {
			initial: () => ({
				board: grid(COLORING_ROWS, COLORING_COLS, ''),
				currentTurn: 0,
				winner: ''
			}),
			play(state, side, { row, col }) {
				if (!inRange(row, COLORING_ROWS) || !inRange(col, COLORING_COLS)) return null;
				if (!legal(state.board, side, row, col, avoidOwn)) return null;
				const board = state.board.map((r) => [...r]);
				board[row][col] = COLORING_SYMBOLS[side];
				const winner = hasMove(board, other(side), avoidOwn) ? '' : COLORING_SYMBOLS[side];
				return { board, winner, currentTurn: other(side) };
			}
		}
	});
}
