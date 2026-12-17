export interface Frame {
	props: Record<string, unknown>;
	holdMs: number;
	click?: string;
}

export interface Scene {
	width: number;
	frames: Frame[];
	still?: number;
}

export type SceneMove = unknown | ((state: Record<string, unknown>) => unknown);

export interface MoveScene {
	width: number;
	seed?: number;
	moves: SceneMove[];
	auto?: number;
	moveMs?: number;
	still?: number;
}

const MOVE_MS = 600;
const START_MS = 800;
const END_MS = 2500;
const noop = () => {};

function topEdge(state: Record<string, unknown>) {
	const nodes = state.nodes as [number, number][];
	const edges = state.edges as [number, number, number][];
	const alive = state.alive as boolean[];
	const side = state.currentTurn;
	const leaf = (node: number) =>
		edges.filter(([a, b], i) => alive[i] && (a === node || b === node)).length === 1;
	const own = edges
		.map(([a, b, owner], i) => ({ i, owner, b, top: Math.max(nodes[a][1], nodes[b][1]) }))
		.filter(({ i, owner }) => alive[i] && owner === side);
	const leaves = own.filter(({ b }) => leaf(b));
	const pool = leaves.length > 0 ? leaves : own;
	pool.sort((p, q) => q.top - p.top || p.i - q.i);
	return { edge: pool[0].i };
}

const bend = (from: number, to: number, height: number): SceneMove => ({ from, to, height });

function finish(frames: Frame[]): Frame[] {
	frames[frames.length - 1].holdMs = END_MS;
	return frames;
}

function ticTacToe(moves: number[]): Frame[] {
	const board: ('X' | 'O' | '')[] = Array(9).fill('');
	const snapshot = () => ({ board: [...board], disabled: true, onMove: noop });
	const frames: Frame[] = [{ props: snapshot(), holdMs: START_MS }];
	moves.forEach((cell, i) => {
		if (board[cell] !== '') throw new Error(`tic-tac-toe: cell ${cell} taken`);
		board[cell] = i % 2 === 0 ? 'X' : 'O';
		frames.push({ props: snapshot(), holdMs: MOVE_MS });
	});
	return finish(frames);
}

function domineering(moves: [number, number][]): Frame[] {
	const size = 8;
	const board: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
	const snapshot = () => ({ board: board.map((r) => [...r]), disabled: true, onMove: noop });
	const frames: Frame[] = [{ props: snapshot(), holdMs: START_MS }];
	moves.forEach(([row, col], i) => {
		const symbol = i % 2 === 0 ? 'H' : 'V';
		const [row2, col2] = symbol === 'H' ? [row, col + 1] : [row + 1, col];
		if (board[row]?.[col] !== '' || board[row2]?.[col2] !== '') {
			throw new Error(`domineering: cannot place ${symbol} at ${row},${col}`);
		}
		board[row][col] = symbol;
		board[row2][col2] = symbol;
		frames.push({ props: snapshot(), holdMs: MOVE_MS });
	});
	return finish(frames);
}

function dotsAndBoxes(moves: ['h' | 'v', number, number][]): Frame[] {
	const hLines: string[][] = Array.from({ length: 5 }, () => Array(4).fill(''));
	const vLines: string[][] = Array.from({ length: 4 }, () => Array(5).fill(''));
	const boxes: string[][] = Array.from({ length: 4 }, () => Array(4).fill(''));
	const snapshot = () => ({
		hLines: hLines.map((r) => [...r]),
		vLines: vLines.map((r) => [...r]),
		boxes: boxes.map((r) => [...r]),
		disabled: true,
		onMove: noop
	});
	const frames: Frame[] = [{ props: snapshot(), holdMs: START_MS }];
	let player = 'P1';

	for (const [type, row, col] of moves) {
		const lines = type === 'h' ? hLines : vLines;
		if (lines[row]?.[col] !== '') throw new Error(`dots-and-boxes: line ${type}${row},${col}`);
		lines[row][col] = player;

		let completed = 0;
		for (let r = 0; r < 4; r++) {
			for (let c = 0; c < 4; c++) {
				const closed = hLines[r][c] && hLines[r + 1][c] && vLines[r][c] && vLines[r][c + 1];
				if (closed && !boxes[r][c]) {
					boxes[r][c] = player;
					completed++;
				}
			}
		}
		if (completed === 0) player = player === 'P1' ? 'P2' : 'P1';
		frames.push({ props: snapshot(), holdMs: MOVE_MS });
	}
	return finish(frames);
}

function nim(takes: number[]): Frame[] {
	let sticks = 21;
	const snapshot = () => ({ sticks, disabled: false, onMove: noop });
	const frames: Frame[] = [{ props: snapshot(), holdMs: START_MS }];
	for (const take of takes) {
		if (take < 1 || take > 3 || take > sticks) throw new Error(`nim: cannot take ${take}`);
		frames.push({ props: snapshot(), holdMs: 450, click: String(take) });
		sticks -= take;
		frames.push({ props: snapshot(), holdMs: 450 });
	}
	return finish(frames);
}

type C4Cell = 'R' | 'B' | '';

function connectFour(columns: number[]): Frame[] {
	const ROWS = 6;
	const COLS = 7;
	const board: C4Cell[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(''));
	const snapshot = (winningCells: [number, number][] | null = null) => ({
		board: board.map((r) => [...r]),
		winningCells,
		disabled: true,
		onMove: noop
	});

	const frames: Frame[] = [{ props: snapshot(), holdMs: START_MS }];
	let player: C4Cell = 'R';

	for (const col of columns) {
		let row = ROWS - 1;
		while (row >= 0 && board[row][col] !== '') row--;
		if (row < 0) throw new Error(`connect-four: column ${col} is full`);
		board[row][col] = player;

		const win = findConnectFourWin(board, row, col);
		if (win) {
			frames.push({ props: snapshot(), holdMs: MOVE_MS });
			frames.push({ props: snapshot(win), holdMs: END_MS });
			return frames;
		}
		frames.push({ props: snapshot(), holdMs: MOVE_MS });
		player = player === 'R' ? 'B' : 'R';
	}
	return finish(frames);
}

function findConnectFourWin(
	board: C4Cell[][],
	row: number,
	col: number
): [number, number][] | null {
	const who = board[row][col];
	for (const [dr, dc] of [
		[0, 1],
		[1, 0],
		[1, 1],
		[1, -1]
	]) {
		const cells: [number, number][] = [[row, col]];
		for (const sign of [1, -1]) {
			let r = row + dr * sign;
			let c = col + dc * sign;
			while (board[r]?.[c] === who) {
				cells.push([r, c]);
				r += dr * sign;
				c += dc * sign;
			}
		}
		if (cells.length >= 4) return cells;
	}
	return null;
}

export const SCENES: Record<string, () => Scene | MoveScene> = {
	'tic-tac-toe': () => ({ width: 512, frames: ticTacToe([4, 1, 0, 8, 6, 3, 2]) }),
	domineering: () => ({
		width: 640,
		frames: domineering([
			[3, 3],
			[2, 5],
			[5, 1],
			[0, 0],
			[6, 4],
			[4, 6],
			[1, 2],
			[5, 3],
			[7, 0],
			[2, 1],
			[0, 5],
			[3, 2]
		])
	}),
	'dots-and-boxes': () => ({
		width: 480,
		frames: dotsAndBoxes([
			['h', 0, 0],
			['v', 0, 0],
			['h', 2, 2],
			['v', 2, 3],
			['h', 1, 0],
			['h', 3, 1],
			['v', 1, 4],
			['v', 0, 1],
			['h', 0, 3],
			['v', 3, 0],
			['h', 4, 2],
			['v', 2, 2],
			['h', 3, 2],
			['h', 1, 3],
			['v', 0, 3],
			['v', 0, 4]
		])
	}),
	nim: () => ({ width: 640, frames: nim([2, 3, 1, 3, 2, 2, 3, 1, 3]), still: 7 }),
	'connect-four': () => ({
		width: 640,
		frames: connectFour([2, 3, 3, 4, 5, 4, 4, 5, 6, 5, 5])
	}),
	hex: () => ({
		width: 640,
		moves: [
			[0, 5],
			[5, 6],
			[1, 5],
			[3, 7],
			[2, 4],
			[6, 5],
			[3, 4],
			[2, 8],
			[4, 4],
			[7, 6],
			[5, 3],
			[4, 2],
			[6, 3],
			[8, 5],
			[7, 3],
			[1, 9],
			[8, 2],
			[9, 4],
			[9, 2],
			[5, 8],
			[10, 2]
		].map(([row, col]) => ({ row, col })),
		moveMs: 450
	}),
	amazons: () => ({
		width: 560,
		moves: [
			[
				[9, 3],
				[3, 3],
				[3, 6]
			],
			[
				[0, 6],
				[2, 4],
				[5, 7]
			],
			[
				[9, 6],
				[6, 6],
				[6, 2]
			],
			[
				[3, 0],
				[3, 2],
				[1, 2]
			],
			[
				[6, 9],
				[4, 7],
				[1, 7]
			],
			[
				[3, 9],
				[5, 9],
				[5, 8]
			],
			[
				[3, 3],
				[5, 3],
				[2, 3]
			],
			[
				[0, 3],
				[1, 4],
				[1, 6]
			]
		].map(([from, to, arrow]) => ({ from, to, arrow })),
		moveMs: 900
	}),
	cram: () => ({
		width: 480,
		moves: (
			[
				[0, 0, 'h'],
				[2, 1, 'v'],
				[0, 3, 'v'],
				[4, 4, 'h'],
				[6, 0, 'h'],
				[1, 5, 'v'],
				[3, 2, 'h'],
				[5, 6, 'v'],
				[4, 0, 'v'],
				[3, 4, 'h'],
				[6, 3, 'h'],
				[0, 5, 'h'],
				[3, 6, 'v']
			] as const
		).map(([row, col, orientation]) => ({ row, col, orientation }))
	}),
	snort: () => ({
		width: 560,
		moves: [
			[2, 3],
			[4, 1],
			[2, 4],
			[4, 5],
			[0, 1],
			[5, 3],
			[1, 4],
			[3, 0],
			[2, 6],
			[4, 2],
			[0, 6],
			[5, 6]
		].map(([row, col]) => ({ row, col }))
	}),
	col: () => ({
		width: 560,
		moves: [
			[2, 3],
			[2, 4],
			[3, 4],
			[3, 3],
			[0, 0],
			[1, 1],
			[5, 6],
			[4, 5],
			[1, 5],
			[5, 1],
			[4, 2],
			[0, 3]
		].map(([row, col]) => ({ row, col }))
	}),
	clobber: () => ({
		width: 520,
		moves: [
			[
				[2, 2],
				[2, 3]
			],
			[
				[3, 2],
				[3, 3]
			],
			[
				[0, 4],
				[1, 4]
			],
			[
				[3, 3],
				[2, 3]
			],
			[
				[3, 1],
				[2, 1]
			],
			[
				[4, 1],
				[4, 0]
			],
			[
				[1, 1],
				[1, 2]
			],
			[
				[0, 1],
				[0, 2]
			]
		].map(([from, to]) => ({ from, to })),
		moveMs: 700
	}),
	gomoku: () => ({
		width: 600,
		moves: [
			[7, 7],
			[8, 9],
			[7, 6],
			[6, 6],
			[7, 5],
			[7, 8],
			[8, 6],
			[7, 4],
			[9, 5],
			[6, 8],
			[9, 6],
			[10, 6],
			[9, 7],
			[9, 8],
			[9, 4],
			[9, 3],
			[8, 5],
			[10, 5],
			[6, 7],
			[5, 8],
			[10, 3]
		].map(([row, col]) => ({ row, col })),
		moveMs: 450
	}),
	'nine-mens-morris': () => ({ width: 520, seed: 3, moves: [], auto: 26, moveMs: 450 }),
	oware: () => ({ width: 680, seed: 5, moves: [], auto: 18, moveMs: 650 }),
	konane: () => ({ width: 520, seed: 11, moves: [], auto: 40, moveMs: 650 }),
	'toads-and-frogs': () => ({ width: 720, seed: 2, moves: [], auto: 60, moveMs: 450 }),
	chomp: () => ({
		width: 520,
		moves: [
			[2, 4],
			[0, 5],
			[3, 1],
			[1, 3],
			[4, 0],
			[0, 3],
			[2, 1],
			[1, 2],
			[0, 2],
			[1, 1],
			[0, 1],
			[1, 0]
		].map(([row, col]) => ({ row, col })),
		moveMs: 800,
		still: 6
	}),
	kayles: () => ({
		width: 680,
		moves: [
			[5, 1],
			[9, 1],
			[11, 2],
			[2, 2],
			[7, 1],
			[0, 1],
			[4, 1],
			[6, 1],
			[8, 1],
			[10, 1]
		].map(([pin, count]) => ({ pin, count })),
		moveMs: 800,
		still: 4
	}),
	sim: () => ({
		width: 520,
		moves: [
			[0, 3],
			[1, 4],
			[1, 2],
			[2, 5],
			[4, 5],
			[0, 1],
			[2, 3],
			[3, 4],
			[0, 5],
			[2, 4],
			[1, 5],
			[0, 2],
			[1, 3]
		].map(([from, to]) => ({ from, to })),
		moveMs: 700
	}),
	'bridg-it': () => ({
		width: 560,
		moves: [
			[5, 5],
			[7, 5],
			[6, 4],
			[7, 3],
			[4, 6],
			[3, 7],
			[4, 8],
			[3, 9],
			[6, 2],
			[7, 1],
			[4, 10],
			[3, 11],
			[6, 6],
			[7, 7],
			[6, 8],
			[7, 9],
			[6, 10],
			[8, 10],
			[7, 11],
			[9, 11]
		].map(([row, col]) => ({ row, col })),
		moveMs: 500
	}),
	dodgem: () => ({ width: 480, seed: 4, moves: [], auto: 40, moveMs: 650, still: 8 }),
	phutball: () => ({
		width: 480,
		moves: [
			{ place: [8, 7] },
			{ place: [10, 7] },
			{ place: [6, 7] },
			{ place: [11, 7] },
			{ place: [5, 8] },
			{ place: [13, 7] },
			{ place: [4, 10] },
			{ place: [14, 6] },
			{ place: [2, 10] },
			{ place: [16, 6] },
			{
				jumps: [
					[7, 7],
					[5, 7],
					[5, 9],
					[3, 11]
				]
			},
			{ place: [4, 11] },
			{ place: [2, 11] },
			{
				jumps: [[5, 11]]
			},
			{ place: [4, 10] },
			{ place: [6, 11] },
			{
				jumps: [
					[3, 9],
					[1, 11]
				]
			},
			{ place: [8, 9] },
			{ place: [0, 11] },
			{ place: [3, 12] },
			{ jumps: [[-1, 11]] }
		],
		moveMs: 600,
		still: 10
	}),
	sprouts: () => ({
		width: 520,
		moves: [
			bend(1, 2, 60),
			bend(0, 1, 90),
			bend(0, 2, -90),
			bend(4, 5, 50),
			bend(3, 6, 45),
			bend(1, 2, 190),
			bend(0, 8, 0)
		],
		moveMs: 900,
		still: 6
	}),
	hackenbush: () => ({
		width: 640,
		seed: 7,
		moves: Array(8).fill(topEdge),
		moveMs: 800,
		still: 0
	})
};
