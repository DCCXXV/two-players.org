import { siteMeta, SITE_NAME } from '$lib/meta';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({
	meta: siteMeta(url, {
		title: `Terms of Service | ${SITE_NAME}`,
		description: 'The terms for using two-players.org.'
	})
});
