import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { DRAW, defineGame, inRange, other, type BaseState, type Side } from '../types';

export interface MorrisMove {
	from?: number | null;
	to: number;
	remove?: number | null;
}

export interface MorrisState extends BaseState {
	board: string[];
	inHand: [number, number];
	lastMove: MorrisMove | null;
	quiet: number;
}

export const MORRIS_POINTS = 24;
export const MORRIS_PIECES = 9;
export const MORRIS_QUIET_DRAW = 50;
export const MORRIS_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export const MORRIS_COORDS: [number, number][] = [
	[0, 0],
	[3, 0],
	[6, 0],
	[1, 1],
	[3, 1],
	[5, 1],
	[2, 2],
	[3, 2],
	[4, 2],
	[0, 3],
	[1, 3],
	[2, 3],
	[4, 3],
	[5, 3],
	[6, 3],
	[2, 4],
	[3, 4],
	[4, 4],
	[1, 5],
	[3, 5],
	[5, 5],
	[0, 6],
	[3, 6],
	[6, 6]
];

export const MORRIS_MILLS = [
	[0, 1, 2],
	[3, 4, 5],
	[6, 7, 8],
	[9, 10, 11],
	[12, 13, 14],
	[15, 16, 17],
	[18, 19, 20],
	[21, 22, 23],
	[0, 9, 21],
	[3, 10, 18],
	[6, 11, 15],
	[1, 4, 7],
	[16, 19, 22],
	[8, 12, 17],
	[5, 13, 20],
	[2, 14, 23]
];

const ADJACENT: number[][] = Array.from({ length: MORRIS_POINTS }, () => []);
for (const [a, b, c] of MORRIS_MILLS) {
	ADJACENT[a].push(b);
	ADJACENT[b].push(a, c);
	ADJACENT[c].push(b);
}

export const count = (board: string[], side: Side) =>
	board.filter((value) => value === MORRIS_SYMBOLS[side]).length;

export function inMill(board: string[], point: number) {
	const symbol = board[point];
	if (!symbol) return false;
	return MORRIS_MILLS.some(
		(mill) => mill.includes(point) && mill.every((p) => board[p] === symbol)
	);
}

export function removable(board: string[], side: Side): number[] {
	const enemy = MORRIS_SYMBOLS[other(side)];
	const pieces = board.flatMap((value, point) => (value === enemy ? [point] : []));
	const free = pieces.filter((point) => !inMill(board, point));
	return free.length > 0 ? free : pieces;
}

export function destinations(state: MorrisState, side: Side, from: number | null): number[] {
	const empty = state.board.flatMap((value, point) => (value === '' ? [point] : []));
	if (state.inHand[side] > 0) return from === null ? empty : [];
	if (from === null || state.board[from] !== MORRIS_SYMBOLS[side]) return [];
	if (count(state.board, side) <= 3) return empty;
	return ADJACENT[from].filter((point) => state.board[point] === '');
}

export function movable(state: MorrisState, side: Side): number[] {
	if (state.inHand[side] > 0) return [];
	return state.board.flatMap((value, point) =>
		value === MORRIS_SYMBOLS[side] && destinations(state, side, point).length > 0 ? [point] : []
	);
}

export function shift(board: string[], side: Side, from: number | null, to: number) {
	const next = [...board];
	if (from !== null) next[from] = '';
	next[to] = MORRIS_SYMBOLS[side];
	return next;
}

function canMove(state: MorrisState, side: Side) {
	return state.inHand[side] > 0 || movable(state, side).length > 0;
}

export default defineGame<MorrisState, MorrisMove>({
	symbols: MORRIS_SYMBOLS,
	View,
	Marker: ShapeMarker,
	rules: {
		initial: () => ({
			board: Array(MORRIS_POINTS).fill(''),
			inHand: [MORRIS_PIECES, MORRIS_PIECES],
			lastMove: null,
			quiet: 0,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, move) {
			const from = move.from ?? null;
			const remove = move.remove ?? null;
			const { to } = move;
			if (!inRange(to, MORRIS_POINTS)) return null;
			if (from !== null && !inRange(from, MORRIS_POINTS)) return null;
			if (!destinations(state, side, from).includes(to)) return null;

			const board = shift(state.board, side, from, to);
			if (inMill(board, to)) {
				if (remove === null || !removable(board, side).includes(remove)) return null;
				board[remove] = '';
			} else if (remove !== null) {
				return null;
			}

			const inHand: [number, number] = [...state.inHand];
			if (from === null) inHand[side]--;
			const quiet = remove !== null || inHand[0] + inHand[1] > 0 ? 0 : state.quiet + 1;
			const next: MorrisState = {
				board,
				inHand,
				lastMove: { from, to, remove },
				quiet,
				currentTurn: other(side),
				winner: ''
			};
			const opponent = other(side);
			if (count(board, opponent) + inHand[opponent] < 3 || !canMove(next, opponent)) {
				next.winner = MORRIS_SYMBOLS[side];
			} else if (quiet >= MORRIS_QUIET_DRAW) {
				next.winner = DRAW;
			}
			return next;
		}
	}
});
