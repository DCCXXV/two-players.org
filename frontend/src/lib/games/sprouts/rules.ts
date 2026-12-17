import type { Side } from '../types';
import { canHoldDot, hasMove, isLegalLine, type Drawing, type Line, type Point } from './geometry';
import { relax } from './relax';

export interface SproutsDrawing extends Drawing {
	lastDot: number;
}

export interface SproutsMove extends Line {
	dot: number;
}

export const START_DOTS: Point[] = [
	[500, 240],
	[240, 700],
	[760, 700]
];

export function start(): SproutsDrawing {
	return { dots: START_DOTS.map(([x, y]) => [x, y]), arcs: [], lastDot: -1 };
}

export function draw(drawing: Drawing, side: Side, { dot, ...line }: SproutsMove): Drawing | null {
	if (!isLegalLine(drawing, line)) return null;
	const { from, to, points } = line;
	if (!points[dot] || !canHoldDot(drawing.dots, points[dot])) return null;
	const path = [drawing.dots[from], ...points, drawing.dots[to]];
	const added = drawing.dots.length;
	return {
		dots: [...drawing.dots, points[dot]],
		arcs: [
			...drawing.arcs,
			{ a: from, b: added, points: path.slice(0, dot + 2), side },
			{ a: added, b: to, points: path.slice(dot + 1), side }
		]
	};
}

export function play(drawing: Drawing, side: Side, move: SproutsMove) {
	const drawn = draw(drawing, side, move);
	if (!drawn) return null;
	const { dots, arcs } = relax(drawn);
	return { drawing: { dots, arcs, lastDot: dots.length - 1 }, over: !hasMove(drawn) };
}
