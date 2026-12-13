import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { defineGame, inRange, other, type BaseState, type Side } from '../types';

export type Square = [number, number];

export type KonaneMove = { remove: Square } | { from: Square; to: Square };

export interface KonaneState extends BaseState {
	board: string[][];
	removed: number;
	firstOut: Square | null;
	lastMove: { remove?: Square; from?: Square; to?: Square } | null;
}

export const KONANE_SIZE = 6;
export const KONANE_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

const OPENINGS: Square[] = [
	[2, 2],
	[3, 3],
	[0, 0],
	[KONANE_SIZE - 1, KONANE_SIZE - 1]
];

const ORTHOGONAL = [
	[-1, 0],
	[1, 0],
	[0, -1],
	[0, 1]
];

const onBoard = ([r, c]: Square) => inRange(r, KONANE_SIZE) && inRange(c, KONANE_SIZE);
const same = (a: Square, b: Square) => a[0] === b[0] && a[1] === b[1];

export function removals(state: KonaneState, side: Side): Square[] {
	const own = KONANE_SYMBOLS[side];
	const candidates: Square[] =
		state.removed === 0
			? OPENINGS
			: state.removed === 1 && state.firstOut
				? ORTHOGONAL.map(([dr, dc]): Square => [state.firstOut![0] + dr, state.firstOut![1] + dc])
				: [];
	return candidates.filter((s) => onBoard(s) && state.board[s[0]][s[1]] === own);
}

export function landings(board: string[][], side: Side, from: Square): Square[] {
	if (board[from[0]]?.[from[1]] !== KONANE_SYMBOLS[side]) return [];
	const enemy = KONANE_SYMBOLS[other(side)];
	const result: Square[] = [];
	for (const [dr, dc] of ORTHOGONAL) {
		let [r, c] = from;
		for (;;) {
			const land: Square = [r + 2 * dr, c + 2 * dc];
			if (!onBoard(land) || board[r + dr][c + dc] !== enemy || board[land[0]][land[1]] !== '') {
				break;
			}
			result.push(land);
			[r, c] = land;
		}
	}
	return result;
}

function canMove(board: string[][], side: Side) {
	return board.some((row, r) => row.some((_, c) => landings(board, side, [r, c]).length > 0));
}

export default defineGame<KonaneState, KonaneMove>({
	symbols: KONANE_SYMBOLS,
	View,
	Marker: ShapeMarker,
	rules: {
		initial: () => ({
			board: Array.from({ length: KONANE_SIZE }, (_, r) =>
				Array.from({ length: KONANE_SIZE }, (_, c) => KONANE_SYMBOLS[(r + c) % 2])
			),
			removed: 0,
			firstOut: null,
			lastMove: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, move) {
			const board = state.board.map((row) => [...row]);
			let next: KonaneState;
			if (state.removed < 2) {
				if (!('remove' in move)) return null;
				const square = move.remove;
				if (!removals(state, side).some((s) => same(s, square))) return null;
				board[square[0]][square[1]] = '';
				next = {
					board,
					removed: state.removed + 1,
					firstOut: state.removed === 0 ? square : state.firstOut,
					lastMove: { remove: square },
					currentTurn: other(side),
					winner: ''
				};
			} else {
				if (!('from' in move)) return null;
				const { from, to } = move;
				if (!landings(state.board, side, from).some((s) => same(s, to))) return null;
				const dr = Math.sign(to[0] - from[0]);
				const dc = Math.sign(to[1] - from[1]);
				for (let [r, c] = from; r !== to[0] || c !== to[1]; r += 2 * dr, c += 2 * dc) {
					board[r + dr][c + dc] = '';
				}
				board[from[0]][from[1]] = '';
				board[to[0]][to[1]] = KONANE_SYMBOLS[side];
				next = { ...state, board, lastMove: { from, to }, currentTurn: other(side) };
			}
			if (next.removed === 2 && !canMove(board, other(side))) {
				next.winner = KONANE_SYMBOLS[side];
			}
			return next;
		}
	}
});
