import View from './View.svelte';
import { defineGame, other, type BaseState } from '../types';

export interface NimState extends BaseState {
	sticks: number;
}

export interface NimMove {
	sticks: number;
}

const SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export default defineGame<NimState, NimMove>({
	symbols: SYMBOLS,
	View,
	rules: {
		initial: () => ({ sticks: 21, currentTurn: 0, winner: '' }),
		play(state, side, { sticks: take }) {
			if (!Number.isInteger(take) || take < 1 || take > 3 || take > state.sticks) return null;
			const sticks = state.sticks - take;
			if (sticks === 0) return { sticks, winner: SYMBOLS[other(side)], currentTurn: side };
			return { sticks, winner: '', currentTurn: other(side) };
		}
	}
});
