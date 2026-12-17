import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { DRAW, defineGame, grid, inRange, other, type BaseState, type Side } from '../types';

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface DodgemMove {
	row: number;
	col: number;
	direction: Direction;
}

export interface DodgemState extends BaseState {
	board: string[][];
	escaped: [number, number];
	lastMove: DodgemMove | null;
	seen?: Record<string, number>;
}

export const DODGEM_SIZE = 4;
export const DODGEM_CARS = DODGEM_SIZE - 1;
export const DODGEM_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];
const REPETITION = 3;

export const STEPS: Record<Direction, [number, number]> = {
	up: [-1, 0],
	down: [1, 0],
	left: [0, -1],
	right: [0, 1]
};

const DIRECTIONS: [Direction[], Direction[]] = [
	['right', 'up', 'down'],
	['up', 'left', 'right']
];

const exits = (side: Side, row: number, col: number) =>
	side === 0 ? col === DODGEM_SIZE : row === -1;

export function directions(board: string[][], side: Side, row: number, col: number): Direction[] {
	if (board[row]?.[col] !== DODGEM_SYMBOLS[side]) return [];
	return DIRECTIONS[side].filter((direction) => {
		const r = row + STEPS[direction][0];
		const c = col + STEPS[direction][1];
		if (exits(side, r, c)) return true;
		return inRange(r, DODGEM_SIZE) && inRange(c, DODGEM_SIZE) && board[r][c] === '';
	});
}

const hasMove = (board: string[][], side: Side) =>
	board.some((row, r) => row.some((_, c) => directions(board, side, r, c).length > 0));

const positionKey = (board: string[][], turn: Side) =>
	`${turn}${board.flat().map((value) => value || '.')}`;

function initialBoard() {
	const board = grid(DODGEM_SIZE, DODGEM_SIZE, '');
	for (let i = 0; i < DODGEM_CARS; i++) {
		board[i][0] = DODGEM_SYMBOLS[0];
		board[DODGEM_SIZE - 1][i + 1] = DODGEM_SYMBOLS[1];
	}
	return board;
}

export default defineGame<DodgemState, DodgemMove>({
	symbols: DODGEM_SYMBOLS,
	View,
	Marker: ShapeMarker,
	scores: (state) => state.escaped,
	rules: {
		initial: () => {
			const board = initialBoard();
			return {
				board,
				escaped: [0, 0],
				lastMove: null,
				seen: { [positionKey(board, 0)]: 1 },
				currentTurn: 0,
				winner: ''
			};
		},
		play(state, side, { row, col, direction }) {
			if (!directions(state.board, side, row, col).includes(direction)) return null;
			const board = state.board.map((r) => [...r]);
			const escaped: [number, number] = [...state.escaped];
			const r = row + STEPS[direction][0];
			const c = col + STEPS[direction][1];
			board[row][col] = '';
			if (exits(side, r, c)) escaped[side]++;
			else board[r][c] = DODGEM_SYMBOLS[side];

			const key = positionKey(board, other(side));
			const seen = { ...state.seen, [key]: (state.seen?.[key] ?? 0) + 1 };
			let winner = '';
			if (escaped[side] === DODGEM_CARS) winner = DODGEM_SYMBOLS[side];
			else if (!hasMove(board, other(side))) winner = DODGEM_SYMBOLS[other(side)];
			else if (seen[key] === REPETITION) winner = DRAW;
			return {
				board,
				escaped,
				lastMove: { row, col, direction },
				seen,
				winner,
				currentTurn: other(side)
			};
		}
	}
});
