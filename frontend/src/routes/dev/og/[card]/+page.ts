import { dev } from '$app/environment';
import { error } from '@sveltejs/kit';
import { GAME_CONFIGS } from '$lib/config/games';
import type { PageLoad } from './$types';

export const prerender = false;

export const load: PageLoad = ({ params }) => {
	if (!dev) error(404, 'Not found');
	if (params.card !== 'site' && !GAME_CONFIGS[params.card]) error(404, 'Unknown card');
	return { card: params.card };
};
