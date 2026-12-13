import { homeJsonLd, siteMeta } from '$lib/meta';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({ meta: siteMeta(url, { jsonLd: homeJsonLd(url) }) });
