#!/usr/bin/env node

import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { SCENES } from '../src/routes/dev/gif/[game]/scenes.ts';
import { THEMES, DEFAULT_THEME } from '../src/lib/theme.ts';

const OUTPUT_WIDTH = 800;
const PORT = 5199;
const BASE = `http://localhost:${PORT}`;
const root = resolve(import.meta.dirname, '..');
const gifDir = join(root, 'static/img/gameplay');

const requested = process.argv.slice(2);
const games = requested.length ? requested : Object.keys(SCENES);
const unknown = games.filter((g) => !SCENES[g]);
if (unknown.length) {
	console.error(
		`Unknown game(s): ${unknown.join(', ')}. Available: ${Object.keys(SCENES).join(', ')}`
	);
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

const frameName = (dir, i) => join(dir, `${String(i).padStart(4, '0')}.png`);

async function record(browser, game, theme, tmp) {
	const scene = SCENES[game]();
	const width = scene.width;
	const context = await browser.newContext({
		viewport: { width: 1000, height: 1000 },
		deviceScaleFactor: OUTPUT_WIDTH / width
	});
	const page = await context.newPage();
	const res = await page.goto(`${BASE}/dev/gif/${game}`);
	if (!res?.ok()) throw new Error(`Scene page for ${game} returned ${res?.status()}`);
	await page.waitForFunction(() => Array.isArray(window.__gifFrames));
	await page.evaluate((id) => document.documentElement.setAttribute('data-palette', id), theme);
	await page.evaluate(() => document.fonts.ready);
	const holds = await page.evaluate(() => window.__gifFrames);
	const target = page.locator('#gif-target');

	let concat = '';
	for (let i = 0; i < holds.length; i++) {
		await page.evaluate((n) => window.__gifSetFrame(n), i);
		await page.mouse.move(0, 0);
		await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null))));
		await target.screenshot({ path: frameName(tmp, i) });
		concat += `file '${frameName(tmp, i)}'\nduration ${holds[i] / 1000}\n`;
	}
	concat += `file '${frameName(tmp, holds.length - 1)}'\n`;
	writeFileSync(join(tmp, 'list.txt'), concat);
	await context.close();

	const outGif = join(gifDir, `${game}-${theme}.gif`);
	execFileSync(
		'ffmpeg',
		[
			'-y',
			'-loglevel',
			'error',
			'-f',
			'concat',
			'-safe',
			'0',
			'-i',
			join(tmp, 'list.txt'),
			'-vf',
			'fps=20,split[a][b];[a]palettegen=reserve_transparent=0[p];[b][p]paletteuse=dither=none',
			'-loop',
			'0',
			outGif
		],
		{ stdio: 'inherit' }
	);
	console.log(`Wrote ${outGif}`);

	const stillFrame = frameName(tmp, scene.still ?? holds.length - 1);
	const outStill = join(gifDir, `${game}-${theme}.png`);
	copyFileSync(stillFrame, outStill);
	console.log(`Wrote ${outStill}`);

	if (theme === DEFAULT_THEME) {
		const outPreview = join(root, 'static/img', `${game}-preview.png`);
		copyFileSync(stillFrame, outPreview);
		console.log(`Wrote ${outPreview}`);
	}
}

mkdirSync(gifDir, { recursive: true });
try {
	await waitForServer();
	const browser = await chromium.launch();
	for (const game of games) {
		for (const { id } of THEMES) {
			const tmp = mkdtempSync(join(tmpdir(), `gif-${game}-${id}-`));
			try {
				await record(browser, game, id, tmp);
			} finally {
				rmSync(tmp, { recursive: true, force: true });
			}
		}
	}
	await browser.close();
} finally {
	server.kill();
}
