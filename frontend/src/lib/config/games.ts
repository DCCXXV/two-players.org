export type GameMode = 'online' | 'solo' | 'computer' | 'analysis';

export const GAME_MODES: { id: GameMode; label: string; short: string }[] = [
	{ id: 'online', label: 'Play online', short: 'Online' },
	{ id: 'solo', label: 'Play solo', short: 'Solo' },
	{ id: 'computer', label: 'vs Computer', short: 'AI' },
	{ id: 'analysis', label: 'Analysis board', short: 'Analysis' }
];

export interface GameConfig {
	id: string; // normalized lowercase with hyphens
	displayName: string;
	searchName?: string;
	kind: 'impartial' | 'partizan';
	tags: string[];
	boardSize: string;
	modes: GameMode[];
	path: string;
	description: string;
	rules: string[];
	sounds: {
		move1: string;
		move2: string;
		gameOver: string;
	};
}

export const GAME_CONFIGS: Record<string, GameConfig> = {
	'tic-tac-toe': {
		id: 'tic-tac-toe',
		displayName: 'Tic-Tac-Toe',
		kind: 'partizan',
		tags: ['placement'],
		boardSize: '3×3',
		modes: ['online', 'solo'],
		path: 'tic-tac-toe',
		description:
			"The classic 3x3 grid game where players alternate placing X's and O's, aiming to get three in a row.",
		rules: [
			'You must place your symbol in an empty square',
			'You must make a move on your turn',
			'Three in a row wins (horizontal, vertical, or diagonal)',
			'Game ends in a draw if the board is full with no winner'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	domineering: {
		id: 'domineering',
		displayName: 'Domineering',
		kind: 'partizan',
		tags: ['placement'],
		boardSize: '8×8',
		modes: ['online', 'solo'],
		path: 'domineering',
		description:
			'A strategic blocking game where one player places horizontal dominoes and the other vertical, competing for space on the grid. The player who can no longer make a valid move loses.',
		rules: [
			'Horizontal player can only place dominoes horizontally',
			'Vertical player can only place dominoes vertically',
			'Dominoes must occupy exactly 2 adjacent empty squares',
			'You lose if you cannot make a valid move on your turn'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	'dots-and-boxes': {
		id: 'dots-and-boxes',
		displayName: 'Dots & Boxes',
		kind: 'impartial',
		tags: ['scoring'],
		boardSize: '4×4 boxes',
		modes: ['online', 'solo'],
		path: 'dots-and-boxes',
		description:
			'Connect dots to form boxes and claim them. The player who completes the most boxes wins!',
		rules: [
			'You must draw a line between two adjacent dots',
			'You cannot draw a line that already exists',
			'Completing a box earns you another turn',
			'Most boxes claimed wins the game'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	nim: {
		id: 'nim',
		displayName: 'Nim',
		kind: 'impartial',
		tags: ['taking', 'misère'],
		boardSize: '21 sticks',
		modes: ['online', 'solo'],
		path: 'nim',
		description:
			'A strategic game starting with 21 sticks. Players take turns removing 1, 2, or 3 sticks. Force your opponent to take the last stick and win!',
		rules: [
			'You must remove 1, 2, or 3 sticks on your turn',
			'You cannot skip your turn',
			'You cannot remove more than 3 sticks',
			'You lose if you take the last stick'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	'connect-four': {
		id: 'connect-four',
		displayName: 'Connect Four',
		kind: 'partizan',
		tags: ['placement'],
		boardSize: '7×6',
		modes: ['online', 'solo'],
		path: 'connect-four',
		description:
			'Drop colored pieces into a 7x6 grid. Be the first to connect four of your discs in a row, horizontally, vertically or diagonally!',
		rules: [
			'Drop a piece into any column that is not full',
			'Pieces fall to the lowest available position',
			'Connect four pieces in a row to win',
			'Game ends in a draw if the board is full with no winner'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	hex: {
		id: 'hex',
		displayName: 'Hex',
		kind: 'partizan',
		tags: ['connection'],
		boardSize: '11×11',
		modes: ['online', 'solo'],
		path: 'hex',
		description:
			'Connect your two sides of the rhombus with an unbroken chain of stones. Someone always wins, because the board can never fill up without a connection.',
		rules: [
			'Circle connects the solid edges, top to bottom',
			'Star connects the dotted edges, left to right',
			'Place one stone per turn on any empty hexagon',
			'Swap rule. On the second move, Star may take over the first stone instead of playing'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	amazons: {
		id: 'amazons',
		displayName: 'Amazons',
		kind: 'partizan',
		tags: ['movement', 'territory'],
		boardSize: '10×10',
		modes: ['online', 'solo'],
		path: 'amazons',
		description:
			'Each turn, move one of your amazons like a chess queen, then shoot an arrow from it like a queen. Arrows burn squares for good. The player who cannot move loses.',
		rules: [
			'Move an amazon any distance in a straight or diagonal line',
			'Amazons and arrows cannot pass through amazons or burned squares',
			"After moving, shoot an arrow the same way from the amazon's new square",
			'If you cannot move on your turn, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	cram: {
		id: 'cram',
		displayName: 'Cram',
		kind: 'impartial',
		tags: ['placement'],
		boardSize: '7×7',
		modes: ['online', 'solo'],
		path: 'cram',
		description:
			'Domineering without sides, where both players place dominoes either way. Whoever places the last domino wins.',
		rules: [
			'Place a domino on two empty adjacent squares',
			'Either player may place horizontally or vertically',
			'Hover toward a neighbouring square to choose the direction',
			'If you cannot place a domino, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	snort: {
		id: 'snort',
		displayName: 'Snort',
		kind: 'partizan',
		tags: ['placement', 'coloring'],
		boardSize: '6×7 grid',
		modes: ['online', 'solo'],
		path: 'snort',
		description:
			'Claim points of a grid one at a time. You may never claim a point next to one your opponent holds. The last player able to move wins.',
		rules: [
			'Claim any empty point on your turn',
			"You cannot claim a point joined by a line to an opponent's point",
			'Points next to your own are fine',
			'If you cannot claim a point, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	col: {
		id: 'col',
		displayName: 'Col',
		kind: 'partizan',
		tags: ['placement', 'coloring'],
		boardSize: '6×7 grid',
		modes: ['online', 'solo'],
		path: 'col',
		description:
			'A map colouring game where you claim points of a grid, but never next to one of your own. The last player able to move wins.',
		rules: [
			'Claim any empty point on your turn',
			'You cannot claim a point joined by a line to one of your own',
			"Points next to your opponent's are fine",
			'If you cannot claim a point, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	clobber: {
		id: 'clobber',
		displayName: 'Clobber',
		kind: 'partizan',
		tags: ['capture'],
		boardSize: '5×6',
		modes: ['online', 'solo'],
		path: 'clobber',
		description:
			'The board starts full of stones. Every move clobbers an enemy stone by stepping onto it. Whoever makes the last capture wins.',
		rules: [
			'Move one of your stones onto an orthogonally adjacent enemy stone',
			'The enemy stone is removed, so every move is a capture',
			'Stones never move onto empty squares',
			'If you cannot capture on your turn, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	hackenbush: {
		id: 'hackenbush',
		displayName: 'Hackenbush',
		kind: 'partizan',
		tags: ['graph'],
		boardSize: '22–28 edges',
		modes: ['online', 'solo'],
		path: 'hackenbush',
		description:
			'Chop edges off a drawing rooted in the ground. Anything no longer connected to the ground falls away. Every game is a new drawing, balanced so neither side starts ahead. The player who cannot cut loses.',
		rules: [
			'Player 1 cuts the solid edges, Player 2 cuts the dotted edges',
			'Cut one edge of your own on each turn',
			'Edges cut off from the ground fall and are removed',
			'If you have no edges left to cut, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	gomoku: {
		id: 'gomoku',
		displayName: 'Gomoku',
		kind: 'partizan',
		tags: ['placement'],
		boardSize: '15×15',
		modes: ['online', 'solo'],
		path: 'gomoku',
		description:
			'Take turns placing stones on the intersections of a big grid. The first player to line up five in a row wins.',
		rules: [
			'Place one stone on any empty intersection',
			'Five or more in a row wins, across, down or diagonally',
			'Stones never move and are never captured',
			'If the board fills up with no line of five, the game is a draw'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	'nine-mens-morris': {
		id: 'nine-mens-morris',
		displayName: 'Nine Men’s Morris',
		kind: 'partizan',
		tags: ['placement', 'movement', 'capture'],
		boardSize: '24 points',
		modes: ['online', 'solo'],
		path: 'nine-mens-morris',
		description:
			'Place your nine pieces, then slide them along the lines. Three in a row makes a mill and lets you take an enemy piece.',
		rules: [
			'First take turns placing your nine pieces on empty points',
			'Then move a piece along a line to a neighbouring empty point',
			'Three of your pieces in a line form a mill, and you remove one enemy piece',
			'Pieces in a mill are safe unless every enemy piece is in a mill',
			'With only three pieces left you may fly to any empty point',
			'You lose with fewer than three pieces or no legal move'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	oware: {
		id: 'oware',
		displayName: 'Oware',
		kind: 'partizan',
		tags: ['sowing', 'scoring'],
		boardSize: '2×6 pits',
		modes: ['online', 'solo'],
		path: 'oware',
		description:
			'The classic mancala game. Sow seeds around the board and capture pits of two or three. Collect more than half of the 48 seeds to win.',
		rules: [
			'Pick one of your pits and sow its seeds one by one counterclockwise',
			'A pit with 12 or more seeds skips the pit it came from',
			'If your last seed makes 2 or 3 in an enemy pit, you capture it and any 2s and 3s right before it',
			'A capture that would take every enemy seed captures nothing',
			'If your opponent has no seeds, you must give them some',
			'The first to collect more than 24 seeds wins'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	konane: {
		id: 'konane',
		displayName: 'Konane',
		kind: 'partizan',
		tags: ['capture', 'movement'],
		boardSize: '6×6',
		modes: ['online', 'solo'],
		path: 'konane',
		description:
			'Hawaiian checkers. Jump over enemy stones to capture them, and keep jumping in a straight line if you can. The last player able to jump wins.',
		rules: [
			'Player 1 opens by removing a stone from the centre or a corner',
			'Player 2 then removes a stone next to the empty square',
			'Capture by jumping over an enemy stone into an empty square',
			'You may keep jumping in the same direction, never turning',
			'If you cannot jump on your turn, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	'toads-and-frogs': {
		id: 'toads-and-frogs',
		displayName: 'Toads and Frogs',
		kind: 'partizan',
		tags: ['movement'],
		boardSize: '1×14',
		modes: ['online', 'solo'],
		path: 'toads-and-frogs',
		description:
			'Toads hop right, frogs hop left, all on one narrow strip. Slide forward or jump a single enemy. Whoever runs out of moves first loses.',
		rules: [
			'Player 1 moves toads to the right, Player 2 moves frogs to the left',
			'Slide one square forward into an empty square',
			'Or jump over one enemy piece into the empty square behind it',
			'Pieces never move backwards and nothing is captured',
			'If you cannot move on your turn, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	chomp: {
		id: 'chomp',
		displayName: 'Chomp',
		kind: 'impartial',
		tags: ['taking'],
		boardSize: '5×7',
		modes: ['online', 'solo'],
		path: 'chomp',
		description:
			'A chocolate bar with one poisoned square. Each bite takes a square and everything below and to the right. Whoever is left with the poison loses.',
		rules: [
			'Pick any remaining square except the poisoned one',
			'That square and every square below and to the right of it are eaten',
			'Both players can bite anywhere on the same bar',
			'Leave your opponent with only the poisoned square to win'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	kayles: {
		id: 'kayles',
		displayName: 'Kayles',
		kind: 'impartial',
		tags: ['taking'],
		boardSize: '13 pins',
		modes: ['online', 'solo'],
		path: 'kayles',
		description:
			'A row of bowling pins. Knock down one pin or two that stand side by side. Whoever knocks down the last pin wins.',
		rules: [
			'Knock down any single pin',
			'Or knock down two pins standing right next to each other',
			'Pins with a gap between them do not count as neighbours',
			'The second pin is already down when the game starts',
			'Whoever knocks down the last pin wins'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	sim: {
		id: 'sim',
		displayName: 'Sim',
		searchName: 'Sim Pencil Game',
		kind: 'partizan',
		tags: ['graph', 'misère'],
		boardSize: '6 dots',
		modes: ['online', 'solo'],
		path: 'sim',
		description:
			'Six dots and two kinds of line. Take turns joining dots and avoid closing a triangle of your own lines, because the first to make one loses.',
		rules: [
			'Join any two dots that are not joined yet',
			'Player 1 draws solid lines, Player 2 draws dotted lines',
			'A triangle only counts if its corners are three of the six dots',
			'Closing a triangle made only of your own lines loses the game',
			'There is never a draw'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	'bridg-it': {
		id: 'bridg-it',
		displayName: 'Bridg-It',
		kind: 'partizan',
		tags: ['connection'],
		boardSize: '6×6',
		modes: ['online', 'solo'],
		path: 'bridg-it',
		description:
			'Two grids of dots woven together. Build bridges between your own dots, cut off your opponent and be the first to join your two sides.',
		rules: [
			'Player 1 joins the top and bottom edges, Player 2 joins the left and right edges',
			'Build one bridge per turn between two neighbouring dots of your own',
			'Bridges can never cross',
			'The first to connect their two edges wins, and there is never a draw'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	dodgem: {
		id: 'dodgem',
		displayName: 'Dodgem',
		searchName: 'Dodgem Board Game',
		kind: 'partizan',
		tags: ['movement'],
		boardSize: '4×4',
		modes: ['online', 'solo'],
		path: 'dodgem',
		description:
			'Drive your three cars off the far side of the board while getting in your opponent’s way. Block them in completely and you lose.',
		rules: [
			'Player 1 drives right, Player 2 drives up',
			'Move one car one square forward or sideways, never backwards',
			'Cars cannot enter an occupied square and nothing is captured',
			'Your cars leave the board only across the far edge',
			'The first to get all three cars off wins',
			'If your opponent has no legal move on their turn, they win',
			'If the same position comes up three times, the game is a draw'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	phutball: {
		id: 'phutball',
		displayName: 'Phutball',
		kind: 'partizan',
		tags: ['placement', 'movement'],
		boardSize: '15×19',
		modes: ['online', 'solo'],
		path: 'phutball',
		description:
			'Also called Philosopher’s Football. Both players share one ball and the same men. Place a man or jump the ball over a line of men to reach your goal.',
		rules: [
			'On your turn either place one man or move the ball',
			'The ball jumps in a straight line over one or more touching men to the next empty point',
			'Men that are jumped over are removed right away',
			'You may keep jumping in any direction for as long as you can',
			'Player 1 scores on or past the top line, Player 2 on or past the bottom line',
			'The ball can leave the board only past a goal line'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	},
	sprouts: {
		id: 'sprouts',
		displayName: 'Sprouts',
		kind: 'impartial',
		tags: ['graph'],
		boardSize: '3 dots',
		modes: ['online', 'solo'],
		path: 'sprouts',
		description:
			'Join dots with a curved line and add a new dot on it. Lines never cross and each dot takes at most three. The last player able to draw wins.',
		rules: [
			'Draw a line from one dot to another, or from a dot back to itself',
			'Lines cannot cross or touch any other line',
			'Place a new dot somewhere on the line you just drew',
			'A dot can have at most three lines, and a new dot already has two',
			'Lines move apart a little after each turn to leave room',
			'If you cannot draw a line on your turn, you lose'
		],
		sounds: {
			move1: '/sounds/move1.wav',
			move2: '/sounds/move2.wav',
			gameOver: '/sounds/gameOver.wav'
		}
	}
};

export function getGameConfig(gameType: string): GameConfig {
	const normalized = gameType.toLowerCase();
	const config = GAME_CONFIGS[normalized];
	if (!config) {
		throw new Error(`Unknown game type: ${gameType}`);
	}
	return config;
}

export function getAllGameConfigs(): GameConfig[] {
	return Object.values(GAME_CONFIGS);
}
