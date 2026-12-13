import View from './View.svelte';
import { defineGame, inRange, other, type BaseState } from '../types';

export interface ChompState extends BaseState {
	widths: number[];
	lastMove: [number, number] | null;
}

export interface ChompMove {
	row: number;
	col: number;
}

export const CHOMP_ROWS = 5;
export const CHOMP_COLS = 7;
const SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export const canBite = (widths: number[], row: number, col: number) =>
	inRange(row, CHOMP_ROWS) &&
	inRange(col, CHOMP_COLS) &&
	!(row === 0 && col === 0) &&
	col < widths[row];

export default defineGame<ChompState, ChompMove>({
	symbols: SYMBOLS,
	View,
	rules: {
		initial: () => ({
			widths: Array(CHOMP_ROWS).fill(CHOMP_COLS),
			lastMove: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { row, col }) {
			if (!canBite(state.widths, row, col)) return null;
			const widths = state.widths.map((width, r) => (r >= row ? Math.min(width, col) : width));
			const winner = widths[0] === 1 && widths[1] === 0 ? SYMBOLS[side] : '';
			return { widths, lastMove: [row, col], winner, currentTurn: other(side) };
		}
	}
});
