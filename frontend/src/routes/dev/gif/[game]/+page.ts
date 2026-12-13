import { dev } from '$app/environment';
import { error } from '@sveltejs/kit';
import { SCENES } from './scenes';
import type { PageLoad } from './$types';
export const prerender = false;

export const load: PageLoad = ({ params }) => {
	if (!dev) error(404, 'Not found');
	if (!SCENES[params.game]) error(404, `No GIF scene for "${params.game}"`);
	return { game: params.game };
};
