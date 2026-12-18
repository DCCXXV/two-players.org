import { getGameConfig } from '$lib/config/games';
import { gameMeta } from '$lib/meta';
import type { PageLoad } from './$types';

interface RoomData {
	id: string;
	name: string;
	game_type: string;
}

async function findRoom(id: string, fetcher: typeof fetch): Promise<RoomData | null> {
	try {
		const res = await fetcher(import.meta.env.VITE_SOCKET_URL + `/api/v1/rooms/${id}`);
		return res.ok ? await res.json() : null;
	} catch {
		return null;
	}
}

export const load: PageLoad = async ({ params, fetch, url }) => {
	const gameConfig = getGameConfig(params.game);
	const room = await findRoom(params.id, fetch);
	return {
		gameId: gameConfig.id,
		roomId: params.id,
		room,
		meta: gameMeta(
			url,
			gameConfig,
			room
				? {
						title: `Join "${room.name}" | ${gameConfig.displayName} on two-players.org`,
						description: `You're invited to a game of ${gameConfig.displayName}. ${gameConfig.description}`,
						noindex: true,
						jsonLd: []
					}
				: { noindex: true, jsonLd: [] }
		)
	};
};
