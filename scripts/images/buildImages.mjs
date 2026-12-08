#!/usr/bin/env node
/**
 * Writes the WebP the pages reference next to each source PNG, with the machine's Chrome or Chromium like
 * scripts/og/buildOgImage.mjs: game cards, home heroes and rules cards at 480×480 (under 80 KB), game backgrounds
 * (public/games/*Bg.png) 1024 wide keeping their ratio (under 150 KB). Each steps its quality down until it fits.
 *
 *   yarn images:build
 *
 * Exits 1 when a source does not load or an image stays over its budget at the lowest quality, 2 without a browser.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT, findChrome, screenshotUnder } from '../smoke/lib.mjs';

const PUBLIC = path.join(ROOT, 'public');
const QUALITIES = [80, 70, 60, 50, 40, 30];
const CARD = { size: 480, maxBytes: 80 * 1024 };
const BG = { width: 1024, maxBytes: 150 * 1024 };
const RULES_ART = ['Accentuation.png', 'Orthography.png', 'Spelling.png']; // imgSrc in config/translations/Content.ts

const pngsIn = (dir, filter = () => true) =>
    readdirSync(path.join(PUBLIC, dir))
        .filter((name) => name.endsWith('.png') && filter(name))
        .sort()
        .map((name) => path.join(PUBLIC, dir, name));

// Width and height from the PNG's IHDR chunk (bytes 16–23).
const pngSize = (file) => {
    const buf = readFileSync(file);
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
};

const jobs = () => [
    ...[...pngsIn('images/games'), ...pngsIn('images/home'), ...pngsIn('images', (name) => RULES_ART.includes(name))].map((file) => ({
        file,
        width: CARD.size,
        height: CARD.size,
        maxBytes: CARD.maxBytes,
    })),
    ...pngsIn('games', (name) => name.endsWith('Bg.png')).map((file) => {
        const { width, height } = pngSize(file);
        return { file, width: BG.width, height: Math.round((BG.width * height) / width), maxBytes: BG.maxBytes };
    }),
];

const main = async () => {
    const executablePath = findChrome();
    if (!executablePath) {
        console.error('No Chrome or Chromium found: set CHROME_PATH to the browser executable.');
        process.exit(2);
    }
    const over = [];
    const failed = [];
    const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
    try {
        const page = await browser.newPage();
        for (const { file, width, height, maxBytes } of jobs()) {
            const src = `data:image/png;base64,${readFileSync(file).toString('base64')}`;
            await page.setViewport({ width, height, deviceScaleFactor: 1 });
            await page.setContent(
                `<html><body style="margin:0;background:transparent"><img src="${src}" style="display:block;width:${width}px;height:${height}px;object-fit:cover"></body></html>`,
                { waitUntil: 'load' },
            );
            if (!(await page.evaluate(() => document.images[0].naturalWidth > 0))) {
                failed.push(path.relative(ROOT, file));
                continue;
            }
            const shot = await screenshotUnder(page, { type: 'webp', maxBytes, qualities: QUALITIES, omitBackground: true });
            const out = file.replace(/\.png$/, '.webp');
            writeFileSync(out, shot.buffer);
            console.log(`${path.relative(ROOT, out)} ${width}x${height} ${Math.round(shot.buffer.length / 1024)} KB q${shot.quality}`);
            if (shot.over) over.push(path.relative(ROOT, out));
        }
    } finally {
        await browser.close();
    }
    if (failed.length) console.error(`Did not load: ${failed.join(', ')}`);
    if (over.length) console.error(`Over budget at quality ${QUALITIES.at(-1)}: ${over.join(', ')}`);
    if (failed.length || over.length) process.exit(1);
};

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
