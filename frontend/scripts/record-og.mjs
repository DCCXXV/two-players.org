#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { GAME_CONFIGS } from '../src/lib/config/games.ts';
import { OG_HEIGHT, OG_WIDTH } from '../src/lib/meta.ts';

const PORT = 5198;
const BASE = `http://localhost:${PORT}`;
const root = resolve(import.meta.dirname, '..');
const outDir = join(root, 'static/img/og');

const requested = process.argv.slice(2);
const cards = requested.length ? requested : ['site', ...Object.keys(GAME_CONFIGS)];
const unknown = cards.filter((c) => c !== 'site' && !GAME_CONFIGS[c]);
if (unknown.length) {
	console.error(`Unknown card(s): ${unknown.join(', ')}`);
	process.exit(1);
}

const server = spawn('bun', ['run', 'dev', '--port', String(PORT), '--strictPort'], {
	cwd: root,
	stdio: ['ignore', 'pipe', 'inherit']
});

async function waitForServer() {
	for (let i = 0; i < 100; i++) {
		const res = await fetch(BASE).catch(() => null);
		if (res && res.status < 500) return;
		await new Promise((r) => setTimeout(r, 300));
	}
	throw new Error('Dev server did not start');
}

mkdirSync(outDir, { recursive: true });
try {
	await waitForServer();
	const browser = await chromium.launch();
	const page = await browser.newPage({ viewport: { width: OG_WIDTH, height: OG_HEIGHT } });
	for (const card of cards) {
		const res = await page.goto(`${BASE}/dev/og/${card}`, { waitUntil: 'networkidle' });
		if (!res?.ok()) throw new Error(`Card ${card} returned ${res?.status()}`);
		await page.evaluate(() => document.fonts.ready);
		await page.evaluate(() =>
			Promise.all([...document.images].map((img) => img.decode().catch(() => null)))
		);
		const out = join(outDir, `${card}.png`);
		await page.locator('#og-card').screenshot({ path: out });
		console.log(`Wrote ${out}`);
	}
	await browser.close();
} finally {
	server.kill();
}
