export interface GameGuide {
	metaDescription: string;
	about: string[];
	strategy: string[];
}

export const GAME_GUIDES: Record<string, GameGuide> = {
	'tic-tac-toe': {
		metaDescription:
			'Play Tic-Tac-Toe online against a friend. Free and with no account needed. Create a room, share the link and get three in a row first.',
		about: [
			'Tic-Tac-Toe, also called noughts and crosses, is one of the oldest and best known pencil and paper games. Two players take turns marking a 3×3 grid, and the first to line up three of their marks wins.',
			'The game is small enough to be solved completely. With perfect play from both sides it always ends in a draw, which makes it a classic first example in game theory and computer science.'
		],
		strategy: [
			'The centre square takes part in four lines, more than any other square, so it is the strongest first move.',
			'Corners are the next best squares, and edges are the weakest.',
			'Aim for a fork, a single move that creates two threats at once, so your opponent can only block one of them.',
			'If you move second and your opponent takes a corner, take the centre. If they take the centre, take a corner.'
		]
	},
	domineering: {
		metaDescription:
			'Play Domineering online 1v1. One player places horizontal dominoes, the other vertical. Free and with no account needed. Create a room and share the link.',
		about: [
			'Domineering is a tiling game for two players, invented by Göran Andersson around 1973 and made popular by Martin Gardner in Scientific American under the name Crosscram. One player places dominoes horizontally, the other vertically, and the first player who cannot place a domino loses.',
			'It is a cornerstone of combinatorial game theory. As the board fills up it splits into separate regions, and each region can be given a value that tells who is ahead in it. The standard 8×8 board has been solved, and the player who moves first can always win.'
		],
		strategy: [
			'Make safe moves, spots where only you can place a domino, like a vertical gap your opponent cannot fill horizontally. Save them for the end.',
			'Block your opponent from building safe moves of their own.',
			'Prefer dominoes that take away two of your opponent’s possible moves at once.',
			'Count the moves left in closed regions. Near the end the game is a race of who has more of them.'
		]
	},
	'dots-and-boxes': {
		metaDescription:
			'Play Dots and Boxes online against a friend. Draw lines, close boxes and claim the most squares. Free and with no account needed.',
		about: [
			'Dots and Boxes was first published by the French mathematician Édouard Lucas in 1889 under the name La Pipopipette. Players take turns drawing a line between two neighbouring dots, and whoever completes a box claims it and moves again.',
			'Under its simple surface the game hides deep strategy, explored in Elwyn Berlekamp’s book The Dots and Boxes Game. Strong players count long chains of boxes and plan to be the one who gets the most of them at the end.'
		],
		strategy: [
			'Avoid drawing the third side of a box early, because it hands that box to your opponent.',
			'The game is decided by long chains, rows of three or more boxes that fall together once someone opens them.',
			'Use the double cross. When taking a chain, leave the last two boxes for your opponent, so they must open the next chain for you.',
			'Learn the long chain rule, which counts dots and long chains to tell you whether you want an even or odd number of chains.'
		]
	},
	nim: {
		metaDescription:
			'Play Nim online 1v1. Take 1, 2 or 3 sticks from a pile of 21 and avoid taking the last one. Free and with no account needed.',
		about: [
			'Nim is one of the oldest mathematical games. Its general form, with several piles, was solved by Charles Bouton in 1901, and that solution became the foundation of combinatorial game theory.',
			'This version uses a single pile of 21 sticks. Players take 1, 2 or 3 sticks per turn, and whoever takes the last stick loses.'
		],
		strategy: [
			'Count in groups of four. You want to leave your opponent 1, 5, 9, 13 or 17 sticks.',
			'If your opponent takes 1, take 3. If they take 2, take 2. If they take 3, take 1. Each round then removes exactly 4 sticks.',
			'With 21 sticks the first player is already in a losing position, and with perfect play the second player always wins.',
			'If you start, take what you can and wait for your opponent to slip off the pattern.'
		]
	},
	'connect-four': {
		metaDescription:
			'Play Connect Four online against a friend. Drop discs into a 7×6 grid and line up four first. Free and with no account needed.',
		about: [
			'Connect Four was released by Milton Bradley in 1974. Players drop discs into a vertical 7×6 grid, and each disc falls to the lowest free space in its column. The first to line up four in a row, column or diagonal wins.',
			'The game was solved in 1988, independently by James D. Allen and Victor Allis. With perfect play the first player wins by starting in the centre column.'
		],
		strategy: [
			'Control the centre column, since it takes part in the most possible lines of four.',
			'Build threats that your opponent cannot block without giving you the square above it.',
			'Watch the row of each threat. The first player profits from threats on odd rows, the second on even rows.',
			'Before every move, check that you are not filling the square right below one of your opponent’s threats.'
		]
	},
	hex: {
		metaDescription:
			'Play Hex online 1v1 on an 11×11 board with the swap rule. Connect your two sides before your opponent. Free and with no account needed.',
		about: [
			'Hex was invented by the Danish mathematician and poet Piet Hein in 1942 and independently by John Nash in 1948. Each player owns two opposite sides of a rhombus of hexagons and tries to join them with an unbroken chain of stones.',
			'A game of Hex can never end in a draw, because when the board fills exactly one player has a connection. Nash proved that the first player has a winning strategy, which is why the swap rule exists. After the first stone, the second player may take it over.'
		],
		strategy: [
			'Use bridges. Two stones with two empty cells between them cannot be cut apart, because you can always answer in the other cell.',
			'The centre of the board is strong and the corners are weak.',
			'Block from a distance. A stone placed right next to an opponent’s chain is easy to walk around.',
			'With the swap rule, open with a move that is neither too strong nor too weak, so your opponent has no easy choice.'
		]
	},
	amazons: {
		metaDescription:
			'Play the Game of the Amazons online 1v1. Move like a queen, shoot arrows and wall your opponent in. Free and with no account needed.',
		about: [
			'The Game of the Amazons was invented by Walter Zamkauskas in Argentina in 1988. Each player has four amazons on a 10×10 board. A turn is a queen move followed by an arrow shot from the amazon that just moved, and the arrow burns its square for the rest of the game.',
			'Every move removes one square from the board, so the game always ends. Near the end the board splits into separate regions, which makes Amazons a favourite of combinatorial game theory and computer game research.'
		],
		strategy: [
			'Mobility comes first. An amazon with few squares to move to is close to being trapped.',
			'Use arrows to cut your opponent’s amazons off from open space, not just to block one move.',
			'Think in territory. A region only your amazons can reach is worth as many moves as it has squares.',
			'Do not let one of your amazons get boxed into a small corner early, or it becomes a wasted piece.'
		]
	},
	cram: {
		metaDescription:
			'Play Cram online 1v1. Place dominoes in either direction on a 7×7 board and make the last move. Free and with no account needed.',
		about: [
			'Cram is the impartial version of Domineering, described in Martin Gardner’s columns and in the book Winning Ways for your Mathematical Plays. Both players may place a domino horizontally or vertically, and whoever places the last domino wins.',
			'Because both players have the same moves, Cram positions can be analysed with nimbers, the numbers of impartial game theory.'
		],
		strategy: [
			'On boards with an even number of rows and columns the second player wins by mirroring every move through the centre. On this 7×7 board that simple trick does not work.',
			'Split the board into regions whose number of remaining moves you can count.',
			'Small isolated gaps decide the ending. A single square is worth nothing, and a pair of squares is worth exactly one move.',
			'Once every region is down to a fixed number of moves, leave an even total after your turn.'
		]
	},
	snort: {
		metaDescription:
			'Play Snort online 1v1. Claim points on a grid but never next to your opponent. Free and with no account needed.',
		about: [
			'Snort is a map colouring game from Winning Ways for your Mathematical Plays by Berlekamp, Conway and Guy, named after the mathematician Simon Norton. Players take turns claiming points, and a point may never sit next to one held by the opponent.',
			'Snort is the opposite of Col. Here you want to sit next to your own points and away from your opponent’s. The last player able to move wins.'
		],
		strategy: [
			'Each point you claim also makes its neighbours unplayable for your opponent, so claim points that block a lot of space.',
			'Stake out areas early. A region surrounded by your own points is yours alone.',
			'Snort positions are hot, which means moving is worth something, so it is rarely good to wait.',
			'Near the end, count the points only you can still claim against the points only your opponent can claim.'
		]
	},
	col: {
		metaDescription:
			'Play Col online 1v1. Claim points on a grid but never next to your own. Free and with no account needed.',
		about: [
			'Col is a map colouring game from Winning Ways for your Mathematical Plays, named after Colin Vout. Players take turns claiming points, and a point may never sit next to one of their own.',
			'It is the opposite of Snort, because here your own points restrict you. Col is a cold game, so in theory its positions are always worth a number, possibly plus a star.'
		],
		strategy: [
			'Each point you claim blocks its neighbours for yourself, so spread out efficiently.',
			'Claiming points next to your opponent’s takes space away from them without costing you any.',
			'Points that only you can still use are safe moves, so save them for later.',
			'In a cold game like Col every move costs you a little, so pick the moves that cost the least.'
		]
	},
	clobber: {
		metaDescription:
			'Play Clobber online 1v1 on a 5×6 board. Every move captures an enemy stone, and the last capture wins. Free and with no account needed.',
		about: [
			'Clobber was invented in 2001 by Michael Albert, J. P. Grossman and Richard Nowakowski. The board starts full of stones in a checkerboard pattern, and every move steps one of your stones onto a neighbouring enemy stone, removing it.',
			'Stones never move to empty squares, so the board breaks into smaller and smaller groups. The player who makes the last capture wins. Clobber has been played at the Computer Olympiad and is a popular subject in combinatorial game theory.'
		],
		strategy: [
			'A stone with no enemy neighbours is dead and can never move again, so avoid leaving your own stones isolated.',
			'Try to isolate your opponent’s stones instead, so they run out of captures first.',
			'Count the moves left in each separate group once the board splits up.',
			'A lone pair of stones, one of each colour, is a single move for whoever takes it first.'
		]
	},
	hackenbush: {
		metaDescription:
			'Play red and blue Hackenbush online 1v1. Cut your edges, drop your opponent’s and make the last cut. A new balanced drawing every game, free and with no account needed.',
		about: [
			'Hackenbush comes from John Conway and Winning Ways for your Mathematical Plays. The drawing is rooted in the ground, each player cuts one of their own edges per turn, and anything no longer connected to the ground falls away. The player who cannot cut loses.',
			'The red and blue version of Hackenbush is the classic introduction to surreal numbers, because every drawing has an exact numerical value. Every drawing here has value 0, so with perfect play the player who moves second wins.'
		],
		strategy: [
			'Cut from the top. A cut near the ground can drop a lot of your own edges.',
			'Edges of yours that sit above your opponent’s edges are weak, because your opponent can drop them with one cut.',
			'An edge of yours on top of an opponent’s edge is worth only half a move to you, so take moves that cost you nothing first.',
			'To value a single stalk, count plus 1 for each of your edges and minus 1 for each of theirs up to the first change of colour. From there on, each edge counts half as much as the one below it.'
		]
	}
};
