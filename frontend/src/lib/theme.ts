import { writable } from 'svelte/store';

export interface Theme {
	id: string;
	name: string;
	left: string;
	right: string;
}

export const THEMES: Theme[] = [
	{ id: 'blue-red', name: 'Blue / Red', left: '#5a9cf2', right: '#e8574f' },
	{ id: 'indigo-gold', name: 'Indigo / Gold', left: '#7d8cf2', right: '#ecbb4a' },
	{ id: 'sage-plum', name: 'Sage / Plum', left: '#8fca86', right: '#bd86dc' }
];

export const DEFAULT_THEME = THEMES[0].id;
const STORAGE_KEY = 'theme';

function isTheme(id: string | null | undefined): id is string {
	return THEMES.some((t) => t.id === id);
}

export const theme = writable<string>(DEFAULT_THEME);

export function initTheme() {
	const fromDocument = document.documentElement.getAttribute('data-palette');
	theme.set(isTheme(fromDocument) ? fromDocument : DEFAULT_THEME);
}

export function setTheme(id: string) {
	if (!isTheme(id)) return;
	theme.set(id);
	document.documentElement.setAttribute('data-palette', id);
	try {
		localStorage.setItem(STORAGE_KEY, id);
	} catch {
		return;
	}
}

export function gameplayGif(gameId: string, themeId: string): string {
	return `/img/gameplay/${gameId}-${themeId}.gif`;
}

export function gameplayPreview(gameId: string, themeId: string): string {
	return `/img/gameplay/${gameId}-${themeId}.png`;
}
