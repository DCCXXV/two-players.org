import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { defineGame, grid, inRange, other, type BaseState, type Side } from '../types';

export interface HexState extends BaseState {
	board: string[][];
	winningPath: [number, number][] | null;
	moves: number;
	swapped: boolean;
}

export type HexMove = { row: number; col: number } | { swap: true };

export const HEX_SIZE = 11;
export const HEX_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

const NEIGHBORS = [
	[-1, 0],
	[-1, 1],
	[0, -1],
	[0, 1],
	[1, -1],
	[1, 0]
];

export function canSwap(state: HexState, side: Side) {
	return side === 1 && state.moves === 1 && !state.swapped && state.winner === '';
}

function connection(board: string[][], side: Side): [number, number][] | null {
	const symbol = HEX_SYMBOLS[side];
	const cell = (i: number, j: number): [number, number] => (side === 0 ? [i, j] : [j, i]);
	const key = ([r, c]: [number, number]) => r * HEX_SIZE + c;
	const parent = new Map<number, [number, number]>();
	const queue: [number, number][] = [];

	for (let j = 0; j < HEX_SIZE; j++) {
		const start = cell(0, j);
		if (board[start[0]][start[1]] === symbol) {
			parent.set(key(start), start);
			queue.push(start);
		}
	}

	while (queue.length > 0) {
		let current = queue.shift()!;
		if ((side === 0 ? current[0] : current[1]) === HEX_SIZE - 1) {
			const path: [number, number][] = [current];
			while (parent.get(key(current)) !== current) {
				current = parent.get(key(current))!;
				path.push(current);
			}
			return path;
		}
		for (const [dr, dc] of NEIGHBORS) {
			const next: [number, number] = [current[0] + dr, current[1] + dc];
			if (!inRange(next[0], HEX_SIZE) || !inRange(next[1], HEX_SIZE)) continue;
			if (parent.has(key(next)) || board[next[0]][next[1]] !== symbol) continue;
			parent.set(key(next), current);
			queue.push(next);
		}
	}
	return null;
}

export default defineGame<HexState, HexMove>({
	symbols: HEX_SYMBOLS,
	View,
	Marker: ShapeMarker,
	wide: true,
	rules: {
		initial: () => ({
			board: grid(HEX_SIZE, HEX_SIZE, ''),
			winningPath: null,
			moves: 0,
			swapped: false,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, move) {
			if ('swap' in move) {
				if (!canSwap(state, side)) return null;
				const board = grid(HEX_SIZE, HEX_SIZE, '');
				state.board.forEach((row, r) =>
					row.forEach((value, c) => {
						if (value === HEX_SYMBOLS[0]) board[c][r] = HEX_SYMBOLS[1];
					})
				);
				return { ...state, board, swapped: true, moves: state.moves + 1, currentTurn: other(side) };
			}
			const { row, col } = move;
			if (!inRange(row, HEX_SIZE) || !inRange(col, HEX_SIZE) || state.board[row][col] !== '') {
				return null;
			}
			const board = state.board.map((r) => [...r]);
			board[row][col] = HEX_SYMBOLS[side];
			const winningPath = connection(board, side);
			return {
				...state,
				board,
				winningPath,
				moves: state.moves + 1,
				winner: winningPath ? HEX_SYMBOLS[side] : '',
				currentTurn: other(side)
			};
		}
	}
});
