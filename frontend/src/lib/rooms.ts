import { derived, get, writable } from 'svelte/store';
import { roomListUpdates } from '$lib/socketStore';

export interface Room {
	id: string;
	name: string;
	game_type: string;
	is_private: boolean;
	created_by?: string | null;
	other_player?: string | null;
	created_at?: string;
}

export const rooms = writable<Room[]>([]);
export const roomsLoading = writable(true);
export const roomsError = writable<string | null>(null);

function byOldest(a: Room, b: Room) {
	if (!a.created_at || !b.created_at) return 0;
	return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
}

export async function loadRooms() {
	roomsLoading.set(true);
	roomsError.set(null);
	try {
		const response = await fetch(import.meta.env.VITE_SOCKET_URL + '/api/v1/rooms?limit=200');
		if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
		const data: Room[] = await response.json();
		rooms.set(data.map((room) => ({ ...room, is_private: !!room.is_private })).sort(byOldest));
	} catch (error) {
		roomsError.set(error instanceof Error ? error.message : 'Failed to load rooms');
		rooms.set([]);
	} finally {
		roomsLoading.set(false);
	}
}

roomListUpdates.subscribe((update) => {
	if (!update) return;
	const others = get(rooms).filter((r) => r.game_type !== update.game_type);
	rooms.set([...others, ...(update.rooms as Room[])].sort(byOldest));
	roomsLoading.set(false);
});

export const openRoomCounts = derived(rooms, ($rooms) => {
	const counts: Record<string, number> = {};
	for (const room of $rooms) {
		if (!room.other_player) counts[room.game_type] = (counts[room.game_type] ?? 0) + 1;
	}
	return counts;
});
