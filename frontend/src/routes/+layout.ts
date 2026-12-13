import { siteMeta } from '$lib/meta';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = ({ url }) => ({ meta: siteMeta(url) });
