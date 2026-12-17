import { getGameModule } from '$lib/games';
import { other, type Side } from '$lib/games/types';
import {
	MORRIS_SYMBOLS,
	count,
	destinations,
	inMill,
	removable,
	shift,
	type MorrisMove,
	type MorrisState
} from '$lib/games/nine-mens-morris';
import { legalPits, type OwareState } from '$lib/games/oware';
import { landings, removals, type KonaneState } from '$lib/games/konane';
import { finishStroke, middleChoice, route } from '$lib/games/sprouts/stroke';
import type { SproutsMove, SproutsState } from '$lib/games/sprouts';
import { directions, type DodgemMove, type DodgemState } from '$lib/games/dodgem';
import { movableCells, type ToadsState } from '$lib/games/toads-and-frogs';

type State = Record<string, unknown> & { currentTurn: number; winner: string };

interface Player<S> {
	moves: (state: S, side: Side) => unknown[];
	score: (state: S, side: Side) => number;
}

function morrisMoves(state: MorrisState, side: Side): MorrisMove[] {
	const froms: (number | null)[] =
		state.inHand[side] > 0
			? [null]
			: state.board.flatMap((value, point) => (value === MORRIS_SYMBOLS[side] ? [point] : []));
	return froms.flatMap((from) =>
		destinations(state, side, from).flatMap((to): MorrisMove[] => {
			const board = shift(state.board, side, from, to);
			if (!inMill(board, to)) return [{ from, to, remove: null }];
			return removable(board, side).map((remove) => ({ from, to, remove }));
		})
	);
}

function konaneMoves(state: KonaneState, side: Side) {
	if (state.removed < 2) return removals(state, side).map((remove) => ({ remove }));
	return state.board.flatMap((row, r) =>
		row.flatMap((_, c) => landings(state.board, side, [r, c]).map((to) => ({ from: [r, c], to })))
	);
}

function sproutsMoves(state: SproutsState): SproutsMove[] {
	return state.dots.flatMap((_, from) =>
		state.dots.slice(from).flatMap((_, i) => {
			const line = route(state, from, from + i);
			return line ? [{ ...line, dot: middleChoice(state, line) }] : [];
		})
	);
}

export function bendLine(
	state: SproutsState,
	{ from, to, height }: { from: number; to: number; height: number }
): SproutsMove | null {
	if (height === 0) {
		const line = route(state, from, to);
		return line && { ...line, dot: middleChoice(state, line) };
	}
	const [a, b] = [state.dots[from], state.dots[to]];
	const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
	const curve = Array.from({ length: 30 }, (_, i): [number, number] => {
		const t = (i + 1) / 31;
		const lift = (height * Math.sin(Math.PI * t)) / length;
		return [
			a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * lift,
			a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * lift
		];
	});
	const line = finishStroke(state, from, to, curve);
	return line && { ...line, dot: middleChoice(state, line) };
}

function dodgemMoves(state: DodgemState, side: Side): DodgemMove[] {
	return state.board.flatMap((row, r) =>
		row.flatMap((_, c) =>
			directions(state.board, side, r, c).map((direction) => ({ row: r, col: c, direction }))
		)
	);
}

const dodgemProgress = (state: DodgemState, side: Side) =>
	state.escaped[side] * 5 +
	state.board
		.flatMap((row, r) => row.map((value, c) => ({ value, steps: side === 0 ? c : 3 - r })))
		.filter(({ value }) => value === (side === 0 ? 'P1' : 'P2'))
		.reduce((sum, { steps }) => sum + steps, 0);

const PLAYERS: Record<string, Player<never>> = {
	sprouts: {
		moves: sproutsMoves,
		score: () => 0
	} as Player<SproutsState>,
	dodgem: {
		moves: dodgemMoves,
		score: (state: DodgemState, side: Side) =>
			dodgemProgress(state, side) +
			(dodgemMoves(state, other(side)).length === 0
				? -100
				: -0.6 * dodgemMoves(state, other(side)).length)
	} as Player<DodgemState>,
	'nine-mens-morris': {
		moves: morrisMoves,
		score: (state: MorrisState, side: Side) => {
			const material = (s: Side) => count(state.board, s) + state.inHand[s];
			return (
				10 * (material(side) - material(other(side))) - 0.2 * morrisMoves(state, other(side)).length
			);
		}
	} as Player<MorrisState>,
	oware: {
		moves: (state: OwareState, side: Side) => legalPits(state.pits, side).map((pit) => ({ pit })),
		score: (state: OwareState, side: Side) => {
			const rules = getGameModule('oware')!.rules!;
			const threat = Math.max(
				0,
				...legalPits(state.pits, other(side)).map((pit) => {
					const next = rules.play(state as never, other(side), { pit }) as unknown as OwareState;
					return next.stores[other(side)] - state.stores[other(side)];
				})
			);
			return state.stores[side] - state.stores[other(side)] - threat;
		}
	} as Player<OwareState>,
	konane: {
		moves: konaneMoves,
		score: (state: KonaneState, side: Side) =>
			konaneMoves(state, side).length - konaneMoves(state, other(side)).length
	} as Player<KonaneState>,
	'toads-and-frogs': {
		moves: (state: ToadsState, side: Side) =>
			movableCells(state.board, side).map((cell) => ({ cell })),
		score: (state: ToadsState, side: Side) =>
			movableCells(state.board, side).length - movableCells(state.board, other(side)).length
	} as Player<ToadsState>
};

export function autoMove(game: string, state: State, random: () => number): unknown {
	const player = PLAYERS[game] as Player<State> | undefined;
	const rules = getGameModule(game)?.rules;
	if (!player || !rules) throw new Error(`No automatic player for ${game}`);
	const side = state.currentTurn as Side;
	let best: unknown = null;
	let bestScore = -Infinity;
	for (const move of player.moves(state, side)) {
		const next = rules.play(state, side, move) as State | null;
		if (!next) continue;
		const won = next.winner === (side === 0 ? 'P1' : 'P2');
		const score = won ? 1000 : player.score(next, side) + random() * 0.5;
		if (score > bestScore) {
			best = move;
			bestScore = score;
		}
	}
	return best;
}
