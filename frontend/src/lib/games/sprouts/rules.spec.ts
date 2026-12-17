import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Side } from '../types';
import { canJoin, isClear, lives, regions, type Drawing, type Point } from './geometry';
import { seeded } from '../hackenbush/picture';
import { relax } from './relax';
import { draw, play, start, type SproutsMove } from './rules';
import { dotChoices, middleChoice, route } from './stroke';

const move = (from: number, to: number, points: Point[], dot: number): SproutsMove => ({
	from,
	to,
	points,
	dot
});

const signature = (drawing: Drawing) =>
	regions(drawing)
		.map((region) => [...region].sort((a, b) => a - b).join())
		.sort()
		.join('|');

const isPlanar = ({ dots, arcs }: Drawing) =>
	arcs.every(({ a, b, points }, i) =>
		isClear({ dots, arcs: arcs.filter((_, j) => j !== i) }, points, a, b)
	);

const GAMES = Number(process.env.SPROUTS_GAMES ?? 8);

const separated = ({ arcs }: Drawing) =>
	Math.min(
		Infinity,
		...arcs.flatMap((one, i) =>
			arcs.slice(i + 1).flatMap((two) => {
				if ([one.a, one.b].some((d) => d === two.a || d === two.b)) return [];
				return one.points.flatMap((p) =>
					two.points.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))
				);
			})
		)
	);

describe('sprouts rules', () => {
	it('joins two dots and adds a third one on the line', () => {
		const result = play(start(), 0, move(1, 2, [[500, 700]], 0))!;
		expect(result.drawing.dots).toHaveLength(4);
		expect(result.drawing.arcs).toHaveLength(2);
		expect(lives(result.drawing.arcs, 3)).toBe(1);
		expect(result.over).toBe(false);
	});

	it('rejects crossing, touching and overlapping lines', () => {
		const { drawing } = play(start(), 0, move(1, 2, [[500, 700]], 0))!;
		const crossing: Point[] = [
			[420, 500],
			[420, 850],
			[800, 850]
		];
		expect(play(drawing, 1, move(0, 2, crossing, 0))).toBeNull();
		expect(play(drawing, 1, move(1, 2, [[400, 700]], 0))).toBeNull();
		expect(play(start(), 0, move(1, 2, [[500, 240]], 0))).toBeNull();
	});

	it('rejects a line that crosses itself or leaves the board', () => {
		const knot: Point[] = [
			[600, 500],
			[600, 800],
			[450, 800],
			[450, 550],
			[800, 550]
		];
		expect(play(start(), 0, move(1, 2, knot, 0))).toBeNull();
		expect(play(start(), 0, move(1, 2, [[500, 1200]], 0))).toBeNull();
		expect(play(start(), 0, move(1, 2, [[500.5, 700]], 0))).toBeNull();
	});

	it('allows a loop but not on a dot with one life', () => {
		const loop: Point[] = [
			[400, 120],
			[600, 120]
		];
		const { drawing } = play(start(), 0, move(0, 0, loop, 0))!;
		expect(lives(drawing.arcs, 0)).toBe(1);
		expect(canJoin(drawing.arcs, 0, 0)).toBe(false);
	});

	it('separates dots inside and outside of a loop', () => {
		const loop: Point[] = [
			[150, 500],
			[150, 850],
			[850, 850],
			[850, 500]
		];
		const drawn = draw(start(), 0, move(0, 0, loop, 1))!;
		expect(signature(drawn)).toBe('0,1,2,3|0,3');
		const inner = route(drawn, 1, 1);
		expect(inner).not.toBeNull();
		expect(signature(draw(drawn, 1, { ...inner!, dot: middleChoice(drawn, inner!) })!)).toBe(
			'0,1,2,3,4|0,3|1,4'
		);
	});

	it('keeps the drawing planar and always playable until the end', () => {
		const games: { moves: (SproutsMove & { side: Side })[]; winner: Side }[] = [];
		let stuck = 0;
		for (let seed = 0; seed < GAMES; seed++) {
			const random = seeded(seed);
			let drawing: Drawing = start();
			const moves: (SproutsMove & { side: Side })[] = [];
			let side: Side = 0;
			for (;;) {
				const pairs = drawing.dots
					.flatMap((_, a) => drawing.dots.map((_, b): [number, number] => [a, b]))
					.filter(([a, b]) => canJoin(drawing.arcs, a, b))
					.map((pair) => ({ pair, order: random() }))
					.sort((p, q) => p.order - q.order);
				const line = pairs.reduce<ReturnType<typeof route>>(
					(found, { pair }) => found ?? route(drawing, pair[0], pair[1]),
					null
				);
				if (!line) {
					stuck++;
					break;
				}
				const choices = dotChoices(drawing, line);
				const next: SproutsMove = {
					...line,
					dot: choices[Math.floor(random() * choices.length)]
				};
				const drawn = draw(drawing, side, next)!;
				expect(drawn).not.toBeNull();
				const relaxed = relax(drawn);
				expect(signature(relaxed)).toBe(signature(drawn));
				expect(isPlanar(relaxed)).toBe(true);
				expect(separated(relaxed)).toBeGreaterThanOrEqual(Math.min(12, separated(drawn)));
				const result = play(drawing, side, next)!;
				moves.push({ ...next, side });
				drawing = result.drawing;
				if (result.over) {
					const leftover = drawing.dots.flatMap((_, a) =>
						drawing.dots.map((_, b) => route(drawing, a, b)).filter(Boolean)
					);
					expect(leftover).toHaveLength(0);
					games.push({ moves, winner: side });
					break;
				}
				side = side === 0 ? 1 : 0;
			}
			expect(moves.length).toBeLessThanOrEqual(8);
		}
		if (process.env.SPROUTS_GAMES) console.log({ finished: games.length, stuck });
		if (process.env.SPROUTS_FIXTURE) {
			writeFileSync(process.env.SPROUTS_FIXTURE, JSON.stringify(games.slice(0, 40)));
		}
		expect(stuck).toBe(0);
	}, 300000);
});
