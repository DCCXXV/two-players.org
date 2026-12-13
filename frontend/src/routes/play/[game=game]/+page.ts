import { getGameConfig } from '$lib/config/games';
import { gameMeta } from '$lib/meta';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, url }) => {
	const gameConfig = getGameConfig(params.game);
	return { gameId: gameConfig.id, meta: gameMeta(url, gameConfig) };
};
