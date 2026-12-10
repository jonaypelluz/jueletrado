#!/usr/bin/env node
/**
 * Renders the social cards (1200×630, og:image and twitter:image, config/Seo.ts) from inline SVG with the machine's
 * Chrome or Chromium, like scripts/icons/buildIcons.mjs. No language text: es and en share them.
 * - public/images/og/default.png: the white «Jueletrado» wordmark on the brand's slanted blue band over black, for
 *   the pages without their own card.
 * - public/images/og/<pageId>.jpg, one per entry of config/ogImages.json: the page's art (a PNG under public/)
 *   cropped to a 630×630 square on the left, the wordmark on the band over black on the right.
 *
 *   yarn og:build
 *
 * Exits 1 when a card reaches 150 KB (a JPEG at its lowest quality) or a page's art did not load, 2 without a browser.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT, findChrome, screenshotUnder } from '../smoke/lib.mjs';

const MAIN_COLOR = '#3399ff'; // $main-color in styles/variables.scss
const BACKGROUND = '#000000'; // header colour, the manifests' theme_color
const WIDTH = 1200;
const HEIGHT = 630;
const MAX_BYTES = 150_000;
const OG_DIR = path.join(ROOT, 'public', 'images', 'og');
const FILE = path.join(OG_DIR, 'default.png');
const JPEG_QUALITIES = [85, 75, 65, 55, 45, 35];
const OG_IMAGES = JSON.parse(readFileSync(path.join(ROOT, 'config', 'ogImages.json'), 'utf8'));
const ART = HEIGHT; // the art square's side, left of the wordmark panel

// Arial Black is not on every machine (not in the jon-ai container): there the wordmark falls back down the
// font-family list to the machine's bold sans-serif, so the PNG can differ slightly between machines.
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  <polygon points="0,230 ${WIDTH},150 ${WIDTH},400 0,480" fill="${MAIN_COLOR}"/>
  <text x="${WIDTH / 2}" y="358" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif"
        font-weight="900" font-size="150" fill="#ffffff">Jueletrado</text>
</svg>`;

// A page's card: its art (data: URI, since a file:// href is blocked from the blank page) on the left, the wordmark
// panel on the right. textLength keeps the wordmark inside the panel whatever font the machine falls back to.
const pageSvg = (artHref) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">
  <defs><clipPath id="panel"><rect x="${ART}" width="${WIDTH - ART}" height="${HEIGHT}"/></clipPath></defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  <polygon points="0,270 ${WIDTH},200 ${WIDTH},420 0,490" fill="${MAIN_COLOR}" clip-path="url(#panel)"/>
  <image id="art" href="${artHref}" width="${ART}" height="${ART}" preserveAspectRatio="xMidYMid slice"/>
  <text x="${(ART + WIDTH) / 2}" y="372" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif"
        font-weight="900" font-size="80" textLength="490" lengthAdjust="spacingAndGlyphs" fill="#ffffff">Jueletrado</text>
</svg>`;

// Writes one page's card as a JPEG under MAX_BYTES; returns its problem, or null.
const renderPage = async (page, pageId, art) => {
    const artFile = path.join(ROOT, 'public', art);
    if (!existsSync(artFile)) return `${pageId}: art ${art} missing`;
    const artHref = `data:image/png;base64,${readFileSync(artFile).toString('base64')}`;
    await page.setContent(`<html><body style="margin:0;background:${BACKGROUND}">${pageSvg(artHref)}</body></html>`, {
        waitUntil: 'load',
    });
    // The SVG <image> keeps its box even when the href does not decode: decode it as an <img> to know.
    const loaded = await page.evaluate(
        (src) =>
            new Promise((resolve) => {
                const img = new Image();
                img.onload = () => resolve(img.naturalWidth > 0);
                img.onerror = () => resolve(false);
                img.src = src;
            }),
        artHref,
    );
    if (!loaded) return `${pageId}: art ${art} did not load`;
    const shot = await screenshotUnder(page, { type: 'jpeg', maxBytes: MAX_BYTES, qualities: JPEG_QUALITIES, omitBackground: false });
    const file = path.join(OG_DIR, `${pageId}.jpg`);
    writeFileSync(file, shot.buffer);
    console.log(`${path.relative(ROOT, file)} ${WIDTH}x${HEIGHT} ${Math.round(shot.buffer.length / 1000)} KB q${shot.quality}`);
    return shot.over ? `${pageId}: over ${MAX_BYTES / 1000} KB at quality ${shot.quality}` : null;
};

const main = async () => {
    const executablePath = findChrome();
    if (!executablePath) {
        console.error('No Chrome or Chromium found: set CHROME_PATH to the browser executable.');
        process.exit(2);
    }
    mkdirSync(OG_DIR, { recursive: true });
    const problems = [];
    const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
    try {
        const page = await browser.newPage();
        await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
        await page.setContent(`<html><body style="margin:0;background:${BACKGROUND}">${svg}</body></html>`);
        await page.screenshot({ path: FILE, omitBackground: false });
        for (const [pageId, art] of Object.entries(OG_IMAGES)) {
            const problem = await renderPage(page, pageId, art);
            if (problem) problems.push(problem);
        }
    } finally {
        await browser.close();
    }
    const { size } = statSync(FILE);
    console.log(`${path.relative(ROOT, FILE)} ${WIDTH}x${HEIGHT} ${Math.round(size / 1000)} KB`);
    if (size >= MAX_BYTES) {
        console.error(`Larger than ${MAX_BYTES / 1000} KB: simplify the art.`);
        process.exit(1);
    }
    if (problems.length) {
        console.error(problems.join('\n'));
        process.exit(1);
    }
};

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
