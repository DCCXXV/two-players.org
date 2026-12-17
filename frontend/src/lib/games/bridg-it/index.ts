import View from './View.svelte';
import Marker from '../hackenbush/Marker.svelte';
import { defineGame, grid, inRange, other, type BaseState, type Side } from '../types';

export type Spot = [number, number];

export interface BridgItState extends BaseState {
	board: string[][];
	lastMove: Spot | null;
	winningPath: Spot[] | null;
}

export interface BridgItMove {
	row: number;
	col: number;
}

export const BRIDG_IT_SIZE = 13;
export const BRIDG_IT_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export const isSpot = (row: number, col: number) =>
	inRange(row - 1, BRIDG_IT_SIZE - 2) && inRange(col - 1, BRIDG_IT_SIZE - 2) && row % 2 === col % 2;

export function bridge(side: Side, row: number, col: number): [Spot, Spot] {
	const vertical = (row % 2 === 1) === (side === 0);
	return vertical
		? [
				[row - 1, col],
				[row + 1, col]
			]
		: [
				[row, col - 1],
				[row, col + 1]
			];
}

function connection(board: string[][], side: Side): Spot[] | null {
	const key = ([r, c]: Spot) => r * BRIDG_IT_SIZE + c;
	const parent = new Map<number, Spot>();
	const queue: Spot[] = [];
	for (let i = 1; i < BRIDG_IT_SIZE; i += 2) {
		const start: Spot = side === 0 ? [0, i] : [i, 0];
		parent.set(key(start), start);
		queue.push(start);
	}
	while (queue.length > 0) {
		let current = queue.shift()!;
		if (current[side] === BRIDG_IT_SIZE - 1) {
			const path = [current];
			while (parent.get(key(current)) !== current) {
				current = parent.get(key(current))!;
				path.push(current);
			}
			return path;
		}
		for (const [dr, dc] of [
			[-1, 0],
			[1, 0],
			[0, -1],
			[0, 1]
		]) {
			const next: Spot = [current[0] + 2 * dr, current[1] + 2 * dc];
			if (!inRange(next[0], BRIDG_IT_SIZE) || !inRange(next[1], BRIDG_IT_SIZE)) continue;
			if (parent.has(key(next))) continue;
			if (board[current[0] + dr][current[1] + dc] !== BRIDG_IT_SYMBOLS[side]) continue;
			parent.set(key(next), current);
			queue.push(next);
		}
	}
	return null;
}

export default defineGame<BridgItState, BridgItMove>({
	symbols: BRIDG_IT_SYMBOLS,
	View,
	Marker,
	rules: {
		initial: () => ({
			board: grid(BRIDG_IT_SIZE, BRIDG_IT_SIZE, ''),
			lastMove: null,
			winningPath: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { row, col }) {
			if (!isSpot(row, col) || state.board[row][col] !== '') return null;
			const board = state.board.map((r) => [...r]);
			board[row][col] = BRIDG_IT_SYMBOLS[side];
			const winningPath = connection(board, side);
			return {
				board,
				lastMove: [row, col],
				winningPath,
				winner: winningPath ? BRIDG_IT_SYMBOLS[side] : '',
				currentTurn: other(side)
			};
		}
	}
});
