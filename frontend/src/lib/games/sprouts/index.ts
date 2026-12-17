import View from './View.svelte';
import Marker from '../hackenbush/Marker.svelte';
import { defineGame, other, type BaseState } from '../types';
import { play, start, type SproutsDrawing, type SproutsMove } from './rules';

export type SproutsState = BaseState & SproutsDrawing;
export type { SproutsMove };

export const SPROUTS_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export default defineGame<SproutsState, SproutsMove>({
	symbols: SPROUTS_SYMBOLS,
	View,
	Marker,
	rules: {
		initial: () => ({ ...start(), currentTurn: 0, winner: '' }),
		play(state, side, move) {
			const result = play(state, side, move);
			if (!result) return null;
			return {
				...result.drawing,
				winner: result.over ? SPROUTS_SYMBOLS[side] : '',
				currentTurn: other(side)
			};
		}
	}
});
