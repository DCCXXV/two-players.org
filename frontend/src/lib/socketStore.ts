import { browser } from '$app/environment';
import type { BaseState } from '$lib/games/types';
import { derived, get, writable } from 'svelte/store';

export type ConnectionStatus = 'connecting' | 'online' | 'offline';

export interface Me {
	id: string;
	name: string;
}

export interface RoomSummary {
	id: string;
	name: string;
	game_type: string;
	created_at: string;
	players: number;
}

export interface PlayerView {
	id: string;
	name: string;
	online: boolean;
}

export interface RoomState {
	roomId: string;
	name: string;
	gameType: string;
	players: [PlayerView | null, PlayerView | null];
	spectators: string[];
	side: 0 | 1 | null;
	game: BaseState & Record<string, unknown>;
	rematch: [boolean, boolean];
}

export interface ChatMessage {
	from: string;
	name: string;
	text: string;
	at: string;
}

export type RoomStatus = 'joining' | 'ready' | 'not_found' | 'closed' | 'left';

export interface RoomView {
	roomId: string;
	status: RoomStatus;
	state: RoomState | null;
	chat: ChatMessage[];
	notice: string | null;
}

interface RoomNotice {
	roomId: string;
	message: string;
	code?: string;
}

type ServerMessage =
	| { type: 'welcome'; payload: { token: string; id: string; name: string } }
	| { type: 'rooms'; payload: { rooms: RoomSummary[] | null } }
	| { type: 'room_created'; payload: { roomId: string; gameType: string } }
	| { type: 'room_state'; payload: RoomState }
	| { type: 'chat_history'; payload: { roomId: string; messages: ChatMessage[] | null } }
	| { type: 'chat'; payload: { roomId: string; message: ChatMessage } }
	| { type: 'room_notice' | 'room_error' | 'room_closed'; payload: RoomNotice }
	| { type: 'left_room'; payload: { roomId: string } }
	| { type: 'error'; payload: { message: string } }
	| { type: 'pong'; payload?: undefined };

const httpBackendUrl: string = import.meta.env.VITE_SOCKET_URL || 'http://localhost:8080';
const wsUrl = httpBackendUrl.replace(/^http/, 'ws') + '/ws';
const STORAGE_KEY = 'tp_session';
const HEARTBEAT_MS = 20000;
const STALE_MS = 45000;
const CREATE_TIMEOUT_MS = 10000;

export const status = writable<ConnectionStatus>('connecting');
export const me = writable<Me | null>(null);
export const displayName = derived(me, ($me) => $me?.name ?? '');
export const roomList = writable<RoomSummary[] | null>(null);
export const room = writable<RoomView | null>(null);
export const lastError = writable<string | null>(null);

let ws: WebSocket | null = null;
let started = false;
let attempt = 0;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
let lastMessageAt = 0;
let desiredRoom: string | null = null;
let noticeTimer: ReturnType<typeof setTimeout> | null = null;
let pendingCreate: {
	resolve: (value: { roomId: string; gameType: string }) => void;
	reject: (reason: Error) => void;
	timer: ReturnType<typeof setTimeout>;
} | null = null;

function loadSession(): { token?: string; name?: string } {
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
	} catch {
		return {};
	}
}

function saveSession(token: string, name: string) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, name }));
	} catch {
		return;
	}
}

function send(type: string, payload?: unknown): boolean {
	if (!ws || ws.readyState !== WebSocket.OPEN || get(status) !== 'online') return false;
	ws.send(JSON.stringify({ type, payload }));
	return true;
}

function scheduleReconnect() {
	if (reconnectTimer) return;
	const delay = Math.min(10000, 500 * 2 ** attempt) + Math.random() * 500;
	attempt++;
	reconnectTimer = setTimeout(() => {
		reconnectTimer = null;
		open();
	}, delay);
}

function reconnectNow() {
	if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
	if (reconnectTimer) {
		clearTimeout(reconnectTimer);
		reconnectTimer = null;
	}
	attempt = 0;
	open();
}

function stopHeartbeat() {
	if (heartbeatTimer) clearInterval(heartbeatTimer);
	heartbeatTimer = null;
}

function startHeartbeat(socket: WebSocket) {
	stopHeartbeat();
	heartbeatTimer = setInterval(() => {
		if (ws !== socket) return;
		if (Date.now() - lastMessageAt > STALE_MS) {
			socket.close();
			return;
		}
		if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'ping' }));
	}, HEARTBEAT_MS);
}

function open() {
	if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
	status.set('connecting');
	let socket: WebSocket;
	try {
		socket = new WebSocket(wsUrl);
	} catch {
		status.set('offline');
		scheduleReconnect();
		return;
	}
	ws = socket;

	socket.onopen = () => {
		if (ws !== socket) return;
		lastMessageAt = Date.now();
		const session = loadSession();
		socket.send(JSON.stringify({ type: 'hello', payload: session }));
		startHeartbeat(socket);
	};

	socket.onmessage = (event) => {
		if (ws !== socket) return;
		lastMessageAt = Date.now();
		let message: ServerMessage;
		try {
			message = JSON.parse(event.data);
		} catch {
			return;
		}
		handle(message);
	};

	socket.onclose = () => {
		if (ws !== socket) return;
		ws = null;
		stopHeartbeat();
		status.set('offline');
		scheduleReconnect();
	};

	socket.onerror = () => {
		socket.close();
	};
}

function updateRoom(roomId: string, change: (view: RoomView) => RoomView) {
	room.update((view) => (view && view.roomId === roomId ? change(view) : view));
}

function handle(message: ServerMessage) {
	switch (message.type) {
		case 'welcome':
			attempt = 0;
			saveSession(message.payload.token, message.payload.name);
			me.set({ id: message.payload.id, name: message.payload.name });
			if (get(status) !== 'online') {
				status.set('online');
				if (desiredRoom) send('join_room', { roomId: desiredRoom });
			}
			break;
		case 'rooms':
			roomList.set(message.payload.rooms ?? []);
			break;
		case 'room_created':
			if (pendingCreate) {
				clearTimeout(pendingCreate.timer);
				pendingCreate.resolve(message.payload);
				pendingCreate = null;
			}
			break;
		case 'room_state':
			updateRoom(message.payload.roomId, (view) => ({
				...view,
				status: 'ready',
				state: message.payload
			}));
			break;
		case 'chat_history':
			updateRoom(message.payload.roomId, (view) => ({
				...view,
				chat: message.payload.messages ?? []
			}));
			break;
		case 'chat':
			updateRoom(message.payload.roomId, (view) => ({
				...view,
				chat: [...view.chat, message.payload.message]
			}));
			break;
		case 'room_notice':
			updateRoom(message.payload.roomId, (view) => ({ ...view, notice: message.payload.message }));
			if (noticeTimer) clearTimeout(noticeTimer);
			noticeTimer = setTimeout(() => {
				updateRoom(message.payload.roomId, (view) => ({ ...view, notice: null }));
			}, 6000);
			break;
		case 'room_error':
			if (desiredRoom === message.payload.roomId) desiredRoom = null;
			updateRoom(message.payload.roomId, (view) => ({ ...view, status: 'not_found', state: null }));
			break;
		case 'room_closed':
			if (desiredRoom === message.payload.roomId) desiredRoom = null;
			updateRoom(message.payload.roomId, (view) => ({ ...view, status: 'closed', state: null }));
			break;
		case 'left_room':
			if (desiredRoom === message.payload.roomId) desiredRoom = null;
			updateRoom(message.payload.roomId, (view) => ({ ...view, status: 'left' }));
			break;
		case 'error':
			if (pendingCreate) {
				clearTimeout(pendingCreate.timer);
				pendingCreate.reject(new Error(message.payload.message));
				pendingCreate = null;
			}
			lastError.set(message.payload.message);
			break;
	}
}

export function connect() {
	if (!browser || started) return;
	started = true;
	window.addEventListener('online', reconnectNow);
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState !== 'visible') return;
		if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'ping' }));
		else reconnectNow();
	});
	open();
}

export function enterRoom(roomId: string) {
	desiredRoom = roomId;
	room.set({ roomId, status: 'joining', state: null, chat: [], notice: null });
	send('join_room', { roomId });
}

export function exitRoom(roomId: string) {
	if (desiredRoom === roomId) {
		desiredRoom = null;
		send('unwatch_room', { roomId });
	}
	if (get(room)?.roomId === roomId) room.set(null);
}

export function leaveRoom(roomId: string) {
	if (!send('leave_room', { roomId })) {
		desiredRoom = null;
		updateRoom(roomId, (view) => ({ ...view, status: 'left' }));
	}
}

export function sendMove(roomId: string, move: unknown) {
	send('move', { roomId, move });
}

export function requestRematch(roomId: string) {
	send('rematch', { roomId });
}

export function sendChat(roomId: string, text: string) {
	return send('chat', { roomId, text });
}

export function setName(name: string) {
	send('set_name', { name });
}

export function createRoom(options: {
	name: string;
	gameType: string;
	private: boolean;
}): Promise<{ roomId: string; gameType: string }> {
	if (pendingCreate) return Promise.reject(new Error('Already creating a room.'));
	return new Promise((resolve, reject) => {
		if (!send('create_room', options)) {
			reject(new Error('Not connected. Try again in a moment.'));
			return;
		}
		const timer = setTimeout(() => {
			pendingCreate = null;
			reject(new Error('The server took too long to answer.'));
		}, CREATE_TIMEOUT_MS);
		pendingCreate = { resolve, reject, timer };
	});
}
