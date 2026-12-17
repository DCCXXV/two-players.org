import View from './View.svelte';
import ShapeMarker from '../ShapeMarker.svelte';
import { defineGame, inRange, other, type BaseState } from '../types';

export interface KaylesState extends BaseState {
	pins: boolean[];
	lastMove: number[] | null;
}

export interface KaylesMove {
	pin: number;
	count: number;
}

export const KAYLES_PINS = 13;
export const KAYLES_FALLEN = 1;
const SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export default defineGame<KaylesState, KaylesMove>({
	symbols: SYMBOLS,
	View,
	Marker: ShapeMarker,
	rules: {
		initial: () => ({
			pins: Array.from({ length: KAYLES_PINS }, (_, i) => i !== KAYLES_FALLEN),
			lastMove: null,
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { pin, count }) {
			if (count !== 1 && count !== 2) return null;
			const hit = count === 1 ? [pin] : [pin, pin + 1];
			if (!hit.every((i) => inRange(i, KAYLES_PINS) && state.pins[i])) return null;
			const pins = state.pins.map((up, i) => up && !hit.includes(i));
			return {
				pins,
				lastMove: hit,
				winner: pins.some(Boolean) ? '' : SYMBOLS[side],
				currentTurn: other(side)
			};
		}
	}
});
