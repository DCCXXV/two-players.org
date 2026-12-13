import { derived } from 'svelte/store';
import { displayName } from '$lib/socketStore';

export const you = derived(displayName, (me) => {
	const isMe = (name: string | null | undefined) => !!me && name === me;
	return {
		isMe,
		name: (name: string | null | undefined) => (isMe(name) ? 'You' : (name ?? '')),
		wins: (name: string | null | undefined) => (isMe(name) ? 'You win' : `${name} wins`),
		turn: (name: string | null | undefined) => (isMe(name) ? 'Your turn' : `${name}'s turn`),
		room: (name: string) => (me && name === `${me}'s room` ? 'Your room' : name)
	};
});
