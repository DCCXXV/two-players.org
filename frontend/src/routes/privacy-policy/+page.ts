import { siteMeta, SITE_NAME } from '$lib/meta';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({
	meta: siteMeta(url, {
		title: `Privacy Policy | ${SITE_NAME}`,
		description: 'What data two-players.org collects and how it is used.'
	})
});
