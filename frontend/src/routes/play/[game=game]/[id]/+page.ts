import { browser } from '$app/environment';
import { getGameConfig } from '$lib/config/games';
import { gameMeta } from '$lib/meta';
import type { PageLoad } from './$types';

interface RoomData {
	id: string;
	name: string;
	game_type: string;
}

async function findRoom(id: string, fetcher: typeof fetch): Promise<RoomData> {
	const stored = browser ? sessionStorage.getItem(`room_${id}`) : null;
	if (stored) return JSON.parse(stored);

	const res = await fetcher(import.meta.env.VITE_SOCKET_URL + `/api/v1/rooms/${id}`);
	if (!res.ok) {
		const body = await res.json().catch(() => ({}));
		throw new Error(body.error || body.message || `HTTP error! status: ${res.status}`);
	}
	return res.json();
}

export const load: PageLoad = async ({ params, fetch, url }) => {
	const gameConfig = getGameConfig(params.game);
	try {
		const room = await findRoom(params.id, fetch);
		return {
			gameId: gameConfig.id,
			room,
			error: null,
			meta: gameMeta(url, gameConfig, {
				title: `Join "${room.name}" | ${gameConfig.displayName} on two-players.org`,
				description: `You're invited to a game of ${gameConfig.displayName}. ${gameConfig.description}`,
				noindex: true,
				jsonLd: []
			})
		};
	} catch (e) {
		return {
			gameId: gameConfig.id,
			room: null,
			error: e instanceof Error ? e.message : 'An unknown error occurred',
			meta: gameMeta(url, gameConfig, { noindex: true, jsonLd: [] })
		};
	}
};
