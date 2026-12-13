import type { GameConfig } from '$lib/config/games';

export const SITE_NAME = 'two-players.org';
export const THEME_COLOR = '#161512';
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface Meta {
	title: string;
	description: string;
	url: string;
	image: string;
	imageAlt: string;
	noindex?: boolean;
}

const canonical = (url: URL) => `${url.origin}${url.pathname}`;

export function siteMeta(url: URL, overrides: Partial<Meta> = {}): Meta {
	return {
		title: 'two-players.org | Combinatorial games online',
		description:
			'Play Hackenbush, Domineering, Dots & Boxes, Hex, Amazons, Nim and more two-player combinatorial games with a friend. No sign-up: create a room and share the link.',
		url: canonical(url),
		image: `${url.origin}/img/og/site.png`,
		imageAlt: 'two-players.org: combinatorial games online',
		...overrides
	};
}

export function gameMeta(url: URL, game: GameConfig, overrides: Partial<Meta> = {}): Meta {
	return {
		title: `${game.displayName} | ${SITE_NAME}`,
		description: game.description,
		url: canonical(url),
		image: `${url.origin}/img/og/${game.id}.png`,
		imageAlt: `A game of ${game.displayName} on ${SITE_NAME}`,
		...overrides
	};
}
