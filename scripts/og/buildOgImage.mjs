#!/usr/bin/env node
/**
 * Renders the generic social card public/images/og/default.png (1200×630, the og:image and twitter:image of every
 * page, config/Seo.ts) from inline SVG with the machine's Chrome or Chromium, like scripts/icons/buildIcons.mjs:
 * the white «Jueletrado» wordmark on the brand's slanted blue band over black. No language text: es and en share it.
 *
 *   yarn og:build
 *
 * Exits 1 when the PNG reaches 150 KB, 2 without a browser.
 */
import { mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT, findChrome } from '../smoke/lib.mjs';

const MAIN_COLOR = '#3399ff'; // $main-color in styles/variables.scss
const BACKGROUND = '#000000'; // header colour, the manifests' theme_color
const WIDTH = 1200;
const HEIGHT = 630;
const MAX_BYTES = 150 * 1024;
const FILE = path.join(ROOT, 'public', 'images', 'og', 'default.png');

// Arial Black is not on every machine (not in the jon-ai container): there the wordmark falls back down the
// font-family list to the machine's bold sans-serif, so the PNG can differ slightly between machines.
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  <polygon points="0,230 ${WIDTH},150 ${WIDTH},400 0,480" fill="${MAIN_COLOR}"/>
  <text x="${WIDTH / 2}" y="358" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif"
        font-weight="900" font-size="150" fill="#ffffff">Jueletrado</text>
</svg>`;

const main = async () => {
    const executablePath = findChrome();
    if (!executablePath) {
        console.error('No Chrome or Chromium found: set CHROME_PATH to the browser executable.');
        process.exit(2);
    }
    mkdirSync(path.dirname(FILE), { recursive: true });
    const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
    try {
        const page = await browser.newPage();
        await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
        await page.setContent(`<html><body style="margin:0;background:${BACKGROUND}">${svg}</body></html>`);
        await page.screenshot({ path: FILE, omitBackground: false });
    } finally {
        await browser.close();
    }
    const { size } = statSync(FILE);
    console.log(`${path.relative(ROOT, FILE)} ${WIDTH}x${HEIGHT} ${Math.round(size / 1024)} KB`);
    if (size >= MAX_BYTES) {
        console.error(`Larger than ${MAX_BYTES / 1024} KB: simplify the art.`);
        process.exit(1);
    }
};

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
