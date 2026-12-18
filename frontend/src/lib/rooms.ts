import { derived } from 'svelte/store';
import { roomList, type RoomSummary } from '$lib/socketStore';

export type Room = RoomSummary;

export const rooms = derived(roomList, ($roomList) => $roomList ?? []);
export const roomsLoading = derived(roomList, ($roomList) => $roomList === null);

export const openRoomCounts = derived(rooms, ($rooms) => {
	const counts: Record<string, number> = {};
	for (const room of $rooms) {
		if (room.players < 2) counts[room.game_type] = (counts[room.game_type] ?? 0) + 1;
	}
	return counts;
});
