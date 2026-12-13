import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { defineGame, inRange, other, type BaseState } from '../types';

export type Square = [number, number];

export interface AmazonsMove {
	from: Square;
	to: Square;
	arrow: Square;
}

export interface AmazonsState extends BaseState {
	board: string[][];
	lastMove: AmazonsMove | null;
}

export const AMAZONS_SIZE = 10;
export const ARROW = 'X';
export const AMAZONS_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

const START: [Square[], Square[]] = [
	[
		[6, 0],
		[9, 3],
		[9, 6],
		[6, 9]
	],
	[
		[3, 0],
		[0, 3],
		[0, 6],
		[3, 9]
	]
];

const DIRECTIONS = [
	[-1, -1],
	[-1, 0],
	[-1, 1],
	[0, -1],
	[0, 1],
	[1, -1],
	[1, 0],
	[1, 1]
];

const same = (a: Square, b: Square) => a[0] === b[0] && a[1] === b[1];

export function queenTargets(board: string[][], from: Square, ignore?: Square): Square[] {
	const targets: Square[] = [];
	for (const [dr, dc] of DIRECTIONS) {
		let r = from[0] + dr;
		let c = from[1] + dc;
		while (inRange(r, AMAZONS_SIZE) && inRange(c, AMAZONS_SIZE)) {
			if (board[r][c] !== '' && !(ignore && same([r, c], ignore))) break;
			targets.push([r, c]);
			r += dr;
			c += dc;
		}
	}
	return targets;
}

function canMove(board: string[][], symbol: string) {
	return board.some((row, r) =>
		row.some(
			(value, c) =>
				value === symbol && DIRECTIONS.some(([dr, dc]) => board[r + dr]?.[c + dc] === '')
		)
	);
}

export default defineGame<AmazonsState, AmazonsMove>({
	symbols: AMAZONS_SYMBOLS,
	View,
	Marker: ShapeMarker,
	rules: {
		initial: () => {
			const board: string[][] = Array.from({ length: AMAZONS_SIZE }, () =>
				Array(AMAZONS_SIZE).fill('')
			);
			START.forEach((squares, side) =>
				squares.forEach(([r, c]) => (board[r][c] = AMAZONS_SYMBOLS[side]))
			);
			return { board, lastMove: null, currentTurn: 0, winner: '' };
		},
		play(state, side, { from, to, arrow }) {
			const symbol = AMAZONS_SYMBOLS[side];
			if (state.board[from[0]]?.[from[1]] !== symbol) return null;
			if (!queenTargets(state.board, from).some((s) => same(s, to))) return null;
			const board = state.board.map((r) => [...r]);
			board[from[0]][from[1]] = '';
			board[to[0]][to[1]] = symbol;
			if (!queenTargets(board, to).some((s) => same(s, arrow))) return null;
			board[arrow[0]][arrow[1]] = ARROW;
			const winner = canMove(board, AMAZONS_SYMBOLS[other(side)]) ? '' : symbol;
			return { board, lastMove: { from, to, arrow }, winner, currentTurn: other(side) };
		}
	}
});
