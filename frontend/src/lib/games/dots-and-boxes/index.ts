import View from './View.svelte';
import { DRAW, defineGame, grid, inRange, other, type BaseState } from '../types';

export interface DotsAndBoxesState extends BaseState {
	hLines: string[][];
	vLines: string[][];
	boxes: string[][];
	boxesCompleted: number;
	scores: [number, number];
}

export interface DotsAndBoxesMove {
	type: string;
	row: number;
	col: number;
}

const SIZE = 4;
export const DOTS_AND_BOXES_SYMBOLS: ['P1', 'P2'] = ['P1', 'P2'];

export default defineGame<DotsAndBoxesState, DotsAndBoxesMove>({
	symbols: DOTS_AND_BOXES_SYMBOLS,
	View,
	scores: (state) => state.scores,
	rules: {
		initial: () => ({
			hLines: grid(SIZE + 1, SIZE, ''),
			vLines: grid(SIZE, SIZE + 1, ''),
			boxes: grid(SIZE, SIZE, ''),
			boxesCompleted: 0,
			scores: [0, 0],
			currentTurn: 0,
			winner: ''
		}),
		play(state, side, { type, row, col }) {
			const horizontal = type === 'h';
			if (!horizontal && type !== 'v') return null;
			const rows = horizontal ? SIZE + 1 : SIZE;
			const cols = horizontal ? SIZE : SIZE + 1;
			if (!inRange(row, rows) || !inRange(col, cols)) return null;
			if ((horizontal ? state.hLines : state.vLines)[row][col] !== '') return null;

			const symbol = DOTS_AND_BOXES_SYMBOLS[side];
			const hLines = state.hLines.map((r) => [...r]);
			const vLines = state.vLines.map((r) => [...r]);
			const boxes = state.boxes.map((r) => [...r]);
			(horizontal ? hLines : vLines)[row][col] = symbol;

			let completed = 0;
			for (let r = 0; r < SIZE; r++) {
				for (let c = 0; c < SIZE; c++) {
					const closed = hLines[r][c] && hLines[r + 1][c] && vLines[r][c] && vLines[r][c + 1];
					if (closed && boxes[r][c] === '') {
						boxes[r][c] = symbol;
						completed++;
					}
				}
			}

			const scores: [number, number] = [...state.scores];
			scores[side] += completed;
			let winner = '';
			if (scores[0] + scores[1] === SIZE * SIZE) {
				winner =
					scores[0] === scores[1] ? DRAW : DOTS_AND_BOXES_SYMBOLS[scores[0] > scores[1] ? 0 : 1];
			}
			const currentTurn = completed > 0 ? side : other(side);
			return { hLines, vLines, boxes, boxesCompleted: completed, scores, winner, currentTurn };
		}
	}
});
