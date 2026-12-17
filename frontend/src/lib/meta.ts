import type { GameConfig } from '$lib/config/games';
import { GAME_GUIDES } from '$lib/config/guides';

export const SITE_NAME = 'two-players.org';
export const THEME_COLOR = '#161512';
export { OG_HEIGHT, OG_WIDTH } from '$lib/og';

export interface Meta {
	title: string;
	description: string;
	url: string;
	image: string;
	imageAlt: string;
	noindex?: boolean;
	jsonLd?: Record<string, unknown>[];
}

const canonical = (url: URL) => `${url.origin}${url.pathname}`;

export function siteMeta(url: URL, overrides: Partial<Meta> = {}): Meta {
	return {
		title: 'two-players.org | Combinatorial games online',
		description:
			'Play Hackenbush, Domineering, Dots & Boxes, Hex, Amazons, Nim and more combinatorial games with a friend. No account needed. Create a room and share the link.',
		url: canonical(url),
		image: `${url.origin}/img/og/site.png`,
		imageAlt: 'two-players.org, combinatorial games online',
		...overrides
	};
}

export function homeJsonLd(url: URL): Record<string, unknown>[] {
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			name: SITE_NAME,
			alternateName: 'Two Players',
			url: `${url.origin}/`
		}
	];
}

function gameJsonLd(url: URL, game: GameConfig, description: string): Record<string, unknown>[] {
	const pageUrl = `${url.origin}/play/${game.path}`;
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'VideoGame',
			name: game.displayName,
			description,
			url: pageUrl,
			image: `${url.origin}/img/og/${game.id}.png`,
			genre: ['Abstract strategy game', 'Board game', 'Combinatorial game'],
			gamePlatform: 'Web browser',
			applicationCategory: 'GameApplication',
			operatingSystem: 'Any',
			playMode: 'MultiPlayer',
			numberOfPlayers: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 2 },
			isAccessibleForFree: true,
			offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
			publisher: { '@type': 'Organization', name: SITE_NAME, url: `${url.origin}/` }
		},
		{
			'@context': 'https://schema.org',
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${url.origin}/` },
				{ '@type': 'ListItem', position: 2, name: game.displayName, item: pageUrl }
			]
		}
	];
}

export function gameMeta(url: URL, game: GameConfig, overrides: Partial<Meta> = {}): Meta {
	const description = GAME_GUIDES[game.id]?.metaDescription ?? game.description;
	return {
		title: `Play ${game.searchName ?? game.displayName} Online 1v1 with a Friend`,
		description,
		url: canonical(url),
		image: `${url.origin}/img/og/${game.id}.png`,
		imageAlt: `A game of ${game.displayName} on ${SITE_NAME}`,
		jsonLd: gameJsonLd(url, game, description),
		...overrides
	};
}
