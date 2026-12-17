import type { BaseState, GameModule } from './types';
import ticTacToe from './tic-tac-toe';
import domineering from './domineering';
import dotsAndBoxes from './dots-and-boxes';
import nim from './nim';
import connectFour from './connect-four';
import hex from './hex';
import amazons from './amazons';
import cram from './cram';
import { coloringGame } from './coloring';
import clobber from './clobber';
import hackenbush from './hackenbush';
import gomoku from './gomoku';
import nineMensMorris from './nine-mens-morris';
import oware from './oware';
import konane from './konane';
import toadsAndFrogs from './toads-and-frogs';
import chomp from './chomp';
import kayles from './kayles';
import sim from './sim';
import bridgIt from './bridg-it';
import dodgem from './dodgem';
import phutball from './phutball';
import sprouts from './sprouts';

type AnyGameModule = GameModule<BaseState & Record<string, unknown>, unknown>;

const register = <S extends BaseState, M>(module: GameModule<S, M>) =>
	module as unknown as AnyGameModule;

export const GAME_MODULES: Record<string, AnyGameModule> = {
	'tic-tac-toe': register(ticTacToe),
	domineering: register(domineering),
	'dots-and-boxes': register(dotsAndBoxes),
	nim: register(nim),
	'connect-four': register(connectFour),
	hex: register(hex),
	amazons: register(amazons),
	cram: register(cram),
	snort: register(coloringGame(false)),
	col: register(coloringGame(true)),
	clobber: register(clobber),
	hackenbush: register(hackenbush),
	gomoku: register(gomoku),
	'nine-mens-morris': register(nineMensMorris),
	oware: register(oware),
	konane: register(konane),
	'toads-and-frogs': register(toadsAndFrogs),
	chomp: register(chomp),
	kayles: register(kayles),
	sim: register(sim),
	'bridg-it': register(bridgIt),
	dodgem: register(dodgem),
	phutball: register(phutball),
	sprouts: register(sprouts)
};

export function getGameModule(id: string): AnyGameModule | undefined {
	return GAME_MODULES[id];
}

export type { AnyGameModule };
