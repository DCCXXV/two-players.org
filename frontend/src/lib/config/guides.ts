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
	},
	gomoku: {
		metaDescription:
			'Play Gomoku online 1v1 on a 15×15 board. Place stones and be the first to get five in a row. Free and with no account needed, just share the link.',
		about: [
			'Gomoku comes from Japan, where its name means five in a row. Players take turns placing stones on the intersections of a grid, traditionally a Go board, and the first to line up five stones across, down or diagonally wins.',
			'The rules take seconds to learn, but the game rewards careful reading of threats. In 1993 Victor Allis proved that the first player can always force a win on a 15×15 board, which is why tournament variants such as Renju add restrictions for the first player.'
		],
		strategy: [
			'An open four, four stones in a row with both ends empty, cannot be stopped. Never let your opponent build one.',
			'An open three must be answered right away, or it turns into an open four on the next move.',
			'Look for double threats. A move that makes a four and an open three at the same time usually wins.',
			'Stay near the centre and near your own stones. Moves far from the action rarely matter.',
			'When defending, block on the side that also builds a line of your own.'
		]
	},
	'nine-mens-morris': {
		metaDescription:
			'Play Nine Men’s Morris online 1v1. Place your nine pieces, form mills and capture enemy pieces. Free and with no account needed, just share the link.',
		about: [
			'Nine Men’s Morris is one of the oldest board games still played today. Boards have been found carved into Roman buildings and medieval churches, and Shakespeare mentions the game in A Midsummer Night’s Dream.',
			'Each player has nine pieces. The game starts with both players placing them on the 24 points of the board, then continues with pieces sliding along the lines. Three pieces in a line form a mill and capture an enemy piece. In 1993 Ralph Gasser showed that perfect play from both sides leads to a draw.'
		],
		strategy: [
			'Do not rush to make mills while placing. Mobility and good points matter more early on.',
			'The middle points of the middle square connect to four neighbours, while corners connect to only two. Points with more neighbours are stronger.',
			'Try to set up a running mill, a piece that can move back and forth between two mills and capture on every move.',
			'Block your opponent’s pieces in. A player with no legal move loses, even with plenty of pieces left.',
			'When you drop to three pieces you can fly anywhere, which makes you dangerous but very fragile.'
		]
	},
	oware: {
		metaDescription:
			'Play Oware online 1v1, the classic mancala game. Sow seeds, capture pits of two or three and collect 25 seeds to win. Free and with no account needed.',
		about: [
			'Oware is the best known game of the mancala family and comes from the Akan people of Ghana. The board has two rows of six pits with four seeds in each, and players take turns sowing seeds from one of their pits around the board.',
			'When the last seed lands in an enemy pit and makes it two or three, those seeds are captured. These are the Abapa rules used in most tournaments. In 2002 John Romein and Henri Bal solved the game by computer and found that perfect play ends in a draw.'
		],
		strategy: [
			'Count before you sow. The last seed lands as many pits ahead as there are seeds in the pit you pick.',
			'Avoid leaving enemy reachable pits of yours with one or two seeds, since a single extra seed turns them into a capture for your opponent.',
			'Building one large pit of 12 or more seeds lets you go all the way around the board and capture several pits at once.',
			'Keep some seeds on your side late in the game so you are never forced into a bad move.',
			'Starving your opponent can work, but remember you must feed them if they run out.'
		]
	},
	konane: {
		metaDescription:
			'Play Konane online 1v1, the traditional Hawaiian jumping game. Capture by jumping enemy stones and be the last player able to move. Free and with no account needed.',
		about: [
			'Konane is a traditional Hawaiian game, sometimes called Hawaiian checkers. It was played on boards of many sizes with black lava and white coral stones, starting from a full checkerboard pattern.',
			'After each player removes one stone to open the board, every move is a jump over an enemy stone, and you can chain jumps in a straight line. There is no scoring, the last player able to move wins. If you like Konane, try Clobber, another game where every move is a capture.'
		],
		strategy: [
			'Count moves, not stones. What matters is who runs out of jumps first.',
			'A jump that leaves your opponent no reply nearby is often worth more than a long chain of captures.',
			'Stones on the edge of the board can only be jumped along the edge, so they are harder to attack.',
			'Late in the game the board splits into separate areas. Work out who has more moves in each area and play where it changes the balance.',
			'Avoid opening lines that give your opponent a double jump.'
		]
	},
	'toads-and-frogs': {
		metaDescription:
			'Play Toads and Frogs online 1v1. Toads hop right, frogs hop left, and the player who runs out of moves loses. Free and with no account needed.',
		about: [
			'Toads and Frogs was introduced in Winning Ways for your Mathematical Plays by Elwyn Berlekamp, John Conway and Richard Guy, the book that founded combinatorial game theory. It is played on a single strip of squares with toads on the left and frogs on the right.',
			'Toads only move right and frogs only move left. A piece slides into the empty square ahead of it or jumps over one enemy piece. Nothing is ever captured, so the game is a pure race of tempo where every spare move counts.'
		],
		strategy: [
			'The game is a race. Count how many moves each side has left before committing.',
			'A toad and a frog facing each other with no gap block each other until someone can jump.',
			'Jumps move a piece two squares at once, which uses up space you may need later. Sometimes sliding is better.',
			'Keep pieces that still have room to move behind them in reserve as spare moves for the endgame.',
			'Try to leave your opponent positions where their only moves help you.'
		]
	},
	chomp: {
		metaDescription:
			'Play Chomp online 1v1. Bite squares off a chocolate bar and leave your opponent with the poisoned piece. Free and with no account needed.',
		about: [
			'Chomp was described by David Gale in 1974, and an equivalent game with divisors was studied earlier by Frederik Schuh. The board is a chocolate bar whose top left square is poisoned. Each bite removes a square together with every square below and to the right of it.',
			'A famous strategy stealing argument shows that the first player can always win on any rectangle bigger than a single square. The proof says nothing about which move wins, so on most boards nobody knows the winning strategy by heart.'
		],
		strategy: [
			'When only the top row and the left column are left, make them the same length. From then on copy your opponent and you win.',
			'When only two rows are left, leave the top row exactly one square longer than the row below.',
			'On a square bar the first player wins by taking the square diagonally next to the poison and then mirroring.',
			'Big bites early are risky. Small bites keep your options open and leave your opponent more ways to go wrong.'
		]
	},
	kayles: {
		metaDescription:
			'Play Kayles online 1v1. Knock down one pin or two neighbouring pins and take the last one to win. Free and with no account needed, just share the link.',
		about: [
			'Kayles was published by Henry Dudeney in The Canterbury Puzzles. Two players bowl at a row of pins so skilfully that they can always knock down any single pin or any two that stand side by side. Whoever takes the last pin wins.',
			'This is Dudeney’s original setup of 13 pins with the second one already down. With a full row the first player can hit the middle and then copy every move, so the missing pin is what makes the game interesting. Richard Guy and Cedric Smith worked out the full theory of Kayles in 1956.'
		],
		strategy: [
			'Aim to leave two identical groups. From then on copy every move your opponent makes in the other group and you will take the last pin.',
			'With a single unbroken row, hit the middle. Take one pin if the row is odd and two if it is even.',
			'Single pins cancel out in pairs, and so do any two groups of the same size.',
			'Groups of 1, 2 and 3 pins together are a losing position for the player to move.',
			'From the opening position only two first moves win against perfect play. Can you find them?'
		]
	},
	sim: {
		metaDescription:
			'Play Sim online 1v1, the pencil game on six dots. Join dots and never close a triangle of your own lines. Free and with no account needed, just share the link.',
		about: [
			'Sim is a pencil and paper game named after Gustavus Simmons, who described it in 1969. Six dots are placed in a hexagon and two players take turns joining them, each with their own kind of line. The first to complete a triangle of their own lines loses.',
			'A draw is impossible. Ramsey theory proves that however you draw the 15 lines between six dots in two colours, there is always a triangle in a single colour. Computers have shown that the second player can always win, but the winning strategy is hard to remember.'
		],
		strategy: [
			'Count your safe lines, the ones that would not close a triangle of your own. The player who runs out first loses.',
			'Try to draw lines that are unsafe for your opponent later anyway and keep your own safe lines for the end.',
			'Two of your lines meeting at a dot make the line between their far ends unsafe for you, so avoid piling up lines at one dot.',
			'A triangle with mixed lines is harmless. Use lines that are already part of one.',
			'Only the six dots count as corners. Places where lines cross in the middle do not matter.'
		]
	},
	'bridg-it': {
		metaDescription:
			'Play Bridg-It online 1v1, also known as the Game of Gale. Build bridges and connect your two sides first. Free and with no account needed, just share the link.',
		about: [
			'Bridg-It was invented by the mathematician David Gale and became popular as the Game of Gale when Martin Gardner wrote about it in Scientific American in 1958. It was later sold as a board game. Each player has their own grid of dots, and the two grids are woven together so that every bridge blocks one of the opponent’s.',
			'Like Hex, it can never end in a draw. Unlike Hex, a simple winning strategy is known. Oliver Gross found a way to pair up the bridges so that the player who moves first can always win. Bridg-It is a special case of the Shannon switching game.'
		],
		strategy: [
			'Every bridge you build also blocks one of your opponent’s, so look for moves that do both jobs at once.',
			'Block from a distance. A bridge right in front of your opponent’s chain is easy to walk around.',
			'Look for double threats. If two different bridges would connect the same two groups, your opponent can only stop one.',
			'The centre matters most early on, because chains from there can turn either way.',
			'The first player has the advantage, so take turns going first if you play several games.'
		]
	},
	dodgem: {
		metaDescription:
			'Play the Dodgem board game online 1v1. Drive your cars off the board and get in your opponent’s way. Free and with no account needed, just share the link.',
		about: [
			'Dodgem was invented by Colin Vout in 1972 while he was a mathematics student at Cambridge, and it appears in Winning Ways for your Mathematical Plays. Each player drives their cars across the board and off the far side, one going right and the other going up.',
			'The smallest version on a 3×3 board is a win for the player who moves first. This is the 4×4 board with three cars each, where perfect play from both sides leads to a draw, so it takes a mistake to lose.'
		],
		strategy: [
			'Getting in the way is worth as much as moving forward. A car that blocks another one can gain you several turns.',
			'Never trap your opponent completely. A player with no legal move on their turn wins.',
			'Sideways moves are useful as waiting moves when you want your opponent to commit first.',
			'Count the moves each side still needs. If you are ahead in the race, open the way and run.',
			'Cars one behind the other slow each other down, so spread them out early.'
		]
	},
	phutball: {
		metaDescription:
			'Play Phutball online 1v1, John Conway’s Philosopher’s Football. Place men, chain jumps and bring the ball to your goal line. Free and with no account needed.',
		about: [
			'Phutball is short for Philosopher’s Football. It was described by John Conway, Elwyn Berlekamp and Richard Guy in Winning Ways for your Mathematical Plays. There is one ball, and every man on the board belongs to both players.',
			'On each turn you either add a man or send the ball jumping over lines of men, as many jumps in a row as you like. One good chain can cross the whole board. Just checking whether a player can win in a single turn is known to be a hard problem for computers.'
		],
		strategy: [
			'Build paths with gaps. Men on every other point in front of the ball make a chain of jumps.',
			'Every path can be used by both players. Before you add a man, check what your opponent could do with it.',
			'Break a dangerous path by placing a man on an empty point where the ball would land.',
			'You do not have to take every jump. Stopping early can leave men on the board that still help you.',
			'Jumping backwards first can be worth it if it lines the ball up with a longer path.'
		]
	},
	sprouts: {
		metaDescription:
			'Play Sprouts online 1v1, the pencil and paper game by John Conway. Draw lines between dots and make the last move. Free and with no account needed.',
		about: [
			'Sprouts was invented in 1967 by John Conway and Michael Paterson at the University of Cambridge and became famous through Martin Gardner’s column in Scientific American. All you need is a few dots. Each turn joins two dots with a line and adds a new dot on that line.',
			'It looks as if it could go on forever, but a game that starts with n dots always ends within 3n minus 1 moves. From three dots that means eight moves at most. With perfect play the first player wins from three dots, and the general pattern for larger games is still an unproven conjecture.'
		],
		strategy: [
			'Count the dots that can still take a line at the end. Those survivors decide whether the game lasts an odd or even number of moves.',
			'Closed loops split the board. A dot alone inside a loop with one free line can never be used again.',
			'Where you place the new dot matters as much as the line, because it decides which side it can be reached from.',
			'From three dots a game lasts between six and eight moves. The first player wants seven and the second player wants six or eight.',
			'Try to trap exactly as many dots as you need to make the last move yours.'
		]
	}
};
