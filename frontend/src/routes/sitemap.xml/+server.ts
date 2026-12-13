import { getAllGameConfigs } from '$lib/config/games';
import type { RequestHandler } from './$types';

const STATIC_PATHS = ['/', '/contact', '/privacy-policy', '/terms-of-service'];

export const GET: RequestHandler = ({ url }) => {
	const paths = [...STATIC_PATHS, ...getAllGameConfigs().map((game) => `/play/${game.path}`)];
	const entries = paths
		.map((path) => `\t<url>\n\t\t<loc>${url.origin}${path}</loc>\n\t</url>`)
		.join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
