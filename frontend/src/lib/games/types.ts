import type { Component } from 'svelte';

export type Side = 0 | 1;

export const DRAW = 'draw';

export interface BaseState {
	currentTurn: number;
	winner: string;
}

export interface ViewProps<S extends BaseState, M> {
	state: S;
	side: Side | null;
	disabled: boolean;
	onMove: (move: M) => void;
}

export interface GameRules<S extends BaseState, M> {
	initial: (random?: () => number) => S;
	play: (state: S, side: Side, move: M) => S | null;
}

export interface GameModule<S extends BaseState, M> {
	symbols: [string, string];
	View: Component<ViewProps<S, M>>;
	Marker?: Component<{ side: Side }>;
	rules?: GameRules<S, M>;
	scores?: (state: S) => [number, number];
	wide?: boolean;
}

export function defineGame<S extends BaseState, M>(module: GameModule<S, M>): GameModule<S, M> {
	return module;
}

export const other = (side: Side): Side => (side === 0 ? 1 : 0);

export const grid = <T>(rows: number, cols: number, value: T): T[][] =>
	Array.from({ length: rows }, () => Array(cols).fill(value));

export const inRange = (value: number, upper: number) =>
	Number.isInteger(value) && value >= 0 && value < upper;

export function winnerSide(state: BaseState, symbols: [string, string]): Side | null {
	const index = symbols.indexOf(state.winner);
	return index === 0 || index === 1 ? index : null;
}
