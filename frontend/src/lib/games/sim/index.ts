import View from './View.svelte';
import Marker from '../hackenbush/Marker.svelte';
import { defineGame, grid, inRange, other, type BaseState } from '../types';

export interface SimState extends BaseState {
	lines: string[][];
	lastMove: [number, number] | null;
	triangle: number[] | null;
}

export interface SimMove {
	from: number;
	to: number;
}

export const SIM_DOTS = 6;
export const SIM_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export default defineGame<SimState, SimMove>({
	symbols: SIM_SYMBOLS,
	View,
	Marker,
	rules: {
		initial: () => ({
			lines: grid(SIM_DOTS, SIM_DOTS, ''),
			lastMove: null,
			triangle: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { from, to }) {
			if (!inRange(from, SIM_DOTS) || !inRange(to, SIM_DOTS) || from === to) return null;
			if (state.lines[from][to] !== '') return null;
			const symbol = SIM_SYMBOLS[side];
			const lines = state.lines.map((row) => [...row]);
			lines[from][to] = symbol;
			lines[to][from] = symbol;
			const third = lines.findIndex((row) => row[from] === symbol && row[to] === symbol);
			return {
				lines,
				lastMove: [from, to],
				triangle: third < 0 ? null : [from, to, third],
				winner: third < 0 ? '' : SIM_SYMBOLS[other(side)],
				currentTurn: other(side)
			};
		}
	}
});
