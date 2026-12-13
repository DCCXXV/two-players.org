import { siteMeta, SITE_NAME } from '$lib/meta';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({
	meta: siteMeta(url, {
		title: `Contact | ${SITE_NAME}`,
		description: 'Questions, bug reports or game suggestions for two-players.org.'
	})
});
