#!/usr/bin/env node
/**
 * Checks the SEO head of every exported page in ./out (run after `yarn build`):
 *
 *   yarn seo:check
 *
 * Walks out/** /index.html. Every walked file is scanned for «wordle» (case-insensitive). Pages with a robots
 * `noindex` (the 404) are skipped otherwise. Per indexable page: non-empty title ≤ 60 and description ≤ 155 code
 * points; absolute canonical equal to the page's own URL; og:title, og:description, og:url (= canonical), og:image,
 * twitter:card; og:image:width 1200 and og:image:height 630; the og:image file in out/ and under 150 KB;
 * <html lang> `en` under /en/, else `es`; an x-default alternate equal to the `es` one; its own-locale alternate
 * equal to its own URL; every alternate pointing to a page in out/ that links back. Across pages: unique
 * titles and descriptions, 17 es/en pairs, exactly the 2 es-only games and every page of config/ogImages.json using its
 * own card (/images/og/<pageId>.jpg) on at least one page.
 *
 * Body links (JUE-0025): every game page has a `.game-about` block with a 120–200 word paragraph and at least 2
 * links to other games; every spelling rule page links to at least 1 game from its `.game-about` block; the home
 * pages have a non-empty `.game-about` paragraph. Every linked game must be an indexable page in out/.
 *
 * Prints one line per failure and exits 1; prints `OK: N pages` and exits 0 when clean; exits 2 without out/.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { OUT, ROOT } from '../smoke/lib.mjs';

const SITE_URL = 'https://jueletrado.com'; // SITE_URL in config/Seo.ts
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 155;
const EXPECTED_PAGES = 36;
const EXPECTED_PAIRS = 17;
const MAX_OG_IMAGE_BYTES = 150_000;
const OG_IMAGES = JSON.parse(readFileSync(path.join(ROOT, 'config', 'ogImages.json'), 'utf8'));
const ES_ONLY = ['/juegos/corregidor-de-acentos/', '/juegos/separador-de-silabas/'].map((p) => SITE_URL + p);
const GAME_PAGE = /^\/(juegos|en\/games)\/[^/]+\/$/;
const RULE_PAGE = /^\/(reglas-de-ortografia|en\/spelling-rules)\//;
const HOME_PAGE = /^\/(en\/)?$/;
const ABOUT_WORDS = [120, 200];

if (!existsSync(OUT)) {
    console.error(`No ${OUT}: run yarn build first.`);
    process.exit(2);
}

/** Every index.html under dir, as paths relative to out/ with forward slashes. */
const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) return walk(full);
        return name === 'index.html' ? [path.relative(OUT, full).split(path.sep).join('/')] : [];
    });

/** The page's own URL: out/index.html → https://jueletrado.com/, out/a/b/index.html → https://jueletrado.com/a/b/. */
const ownUrl = (file) => {
    const rel = path.posix.dirname(file) === '.' ? '' : path.posix.dirname(file);
    return `${SITE_URL}/${rel ? `${rel}/` : ''}`;
};

/** Attribute value regardless of how the HTML cased its name (hrefLang vs hreflang). */
const attr = (el, name) => {
    const hit = Object.entries(el.attributes).find(([key]) => key.toLowerCase() === name);
    return hit ? hit[1] : undefined;
};

const meta = (root, key, value) => {
    const el = root.querySelectorAll('meta').find((m) => attr(m, key) === value);
    return el ? attr(el, 'content') : undefined;
};

const codePoints = (s) => [...s].length;

const failures = [];
const fail = (url, message) => failures.push(`${url}: ${message}`);

const pages = new Map(); // own URL → { title, description, alternates: Map<hreflang, href> }
const ogImagesUsed = new Set(); // og:image paths, e.g. /images/og/home.jpg

for (const file of walk(OUT)) {
    const html = readFileSync(path.join(OUT, file), 'utf8');
    const url = ownUrl(file);
    if (/wordle/i.test(html)) fail(url, 'contains «wordle»');

    const root = parse(html);
    const robots = meta(root, 'name', 'robots') ?? '';
    if (/noindex/i.test(robots)) continue;

    const title = (root.querySelector('title')?.text ?? '').trim();
    const description = (meta(root, 'name', 'description') ?? '').trim();
    if (!title) fail(url, 'empty or missing <title>');
    else if (codePoints(title) > MAX_TITLE) fail(url, `title longer than ${MAX_TITLE} (${codePoints(title)}): ${title}`);
    if (!description) fail(url, 'empty or missing meta description');
    else if (codePoints(description) > MAX_DESCRIPTION)
        fail(url, `description longer than ${MAX_DESCRIPTION} (${codePoints(description)}): ${description}`);

    const links = root.querySelectorAll('link');
    const canonical = links.find((l) => attr(l, 'rel') === 'canonical');
    const canonicalHref = canonical ? attr(canonical, 'href') : undefined;
    if (!canonicalHref) fail(url, 'missing canonical');
    else if (!/^https?:\/\//.test(canonicalHref)) fail(url, `canonical not absolute: ${canonicalHref}`);
    else if (canonicalHref !== url) fail(url, `canonical ${canonicalHref} is not the page's own URL`);

    for (const property of ['og:title', 'og:description', 'og:url', 'og:image']) {
        if (!meta(root, 'property', property)) fail(url, `missing ${property}`);
    }
    const ogUrl = meta(root, 'property', 'og:url');
    if (ogUrl && ogUrl !== url) fail(url, `og:url ${ogUrl} is not the page's own URL`);
    const ogImage = meta(root, 'property', 'og:image');
    if (ogImage && !ogImage.startsWith(`${SITE_URL}/`)) fail(url, `og:image not absolute on ${SITE_URL}: ${ogImage}`);
    else if (ogImage) {
        const imagePath = ogImage.slice(SITE_URL.length);
        ogImagesUsed.add(imagePath);
        const imageFile = path.join(OUT, imagePath);
        if (!existsSync(imageFile)) fail(url, `og:image ${imagePath} not in out/`);
        else {
            const { size } = statSync(imageFile);
            if (size >= MAX_OG_IMAGE_BYTES) fail(url, `og:image ${imagePath} is ${size} bytes, limit ${MAX_OG_IMAGE_BYTES}`);
        }
    }
    const ogImageWidth = meta(root, 'property', 'og:image:width');
    const ogImageHeight = meta(root, 'property', 'og:image:height');
    if (ogImageWidth !== '1200' || ogImageHeight !== '630')
        fail(url, `og:image size ${ogImageWidth ?? '?'}x${ogImageHeight ?? '?'}, expected 1200x630`);
    const twitterCard = meta(root, 'name', 'twitter:card');
    if (twitterCard !== 'summary_large_image') fail(url, `twitter:card is ${twitterCard ?? 'missing'}, expected summary_large_image`);

    const isEn = url.startsWith(`${SITE_URL}/en/`);
    const locale = isEn ? 'en' : 'es';
    const lang = root.querySelector('html')?.getAttribute('lang');
    if (lang !== locale) fail(url, `<html lang="${lang}"> should be "${locale}"`);

    const alternates = new Map();
    for (const l of links.filter((l) => attr(l, 'rel') === 'alternate' && attr(l, 'hreflang'))) {
        alternates.set(attr(l, 'hreflang'), attr(l, 'href'));
    }
    if (!alternates.get('x-default')) fail(url, 'missing x-default alternate');
    else if (alternates.get('x-default') !== alternates.get('es'))
        fail(url, `x-default ${alternates.get('x-default')} differs from es alternate ${alternates.get('es')}`);
    if (alternates.get(locale) !== url) fail(url, `own ${locale} alternate ${alternates.get(locale)} is not the page's own URL`);

    // Body: the about block and its links to games.
    const pagePath = url.slice(SITE_URL.length);
    const about = root.querySelector('.game-about');
    const aboutText = (about?.querySelector('p')?.text ?? '').trim();
    const gameLinks = (about?.querySelectorAll('a') ?? [])
        .map((a) => attr(a, 'href') ?? '')
        .filter((href) => GAME_PAGE.test(href) && SITE_URL + href !== url);
    if (GAME_PAGE.test(pagePath)) {
        const words = aboutText ? aboutText.split(/\s+/).length : 0;
        if (words < ABOUT_WORDS[0] || words > ABOUT_WORDS[1])
            fail(url, `about text has ${words} words, expected ${ABOUT_WORDS[0]}–${ABOUT_WORDS[1]}`);
        if (gameLinks.length < 2) fail(url, `${gameLinks.length} related game link(s), expected at least 2`);
    } else if (RULE_PAGE.test(pagePath)) {
        if (gameLinks.length < 1) fail(url, 'no «Practica con…» link to a game');
    } else if (HOME_PAGE.test(pagePath) && !aboutText) fail(url, 'missing home about paragraph');

    pages.set(url, { title, description, alternates, gameLinks });
}

// Linked games exist.
for (const [url, { gameLinks }] of pages) {
    for (const href of gameLinks) {
        if (!pages.has(SITE_URL + href)) fail(url, `game link ${href} is not an indexable page in out/`);
    }
}

// Alternates: each target exists in out/ (indexable) and links back.
for (const [url, { alternates }] of pages) {
    for (const [hreflang, href] of alternates) {
        if (href === url) continue;
        const target = pages.get(href);
        if (!target) fail(url, `${hreflang} alternate ${href} is not an indexable page in out/`);
        else if (![...target.alternates.values()].includes(url)) fail(url, `${hreflang} alternate ${href} does not link back`);
    }
}

// Unique titles and descriptions.
for (const field of ['title', 'description']) {
    const seen = new Map();
    for (const [url, page] of pages) {
        if (!page[field]) continue;
        seen.set(page[field], [...(seen.get(page[field]) ?? []), url]);
    }
    for (const [value, urls] of seen) {
        if (urls.length > 1) failures.push(`duplicate ${field} «${value}» on ${urls.join(', ')}`);
    }
}

// Pairs and es-only pages.
const pairs = new Set();
const esOnly = [];
for (const [url, { alternates }] of pages) {
    const es = alternates.get('es');
    const en = alternates.get('en');
    if (es && en) pairs.add(`${es} ${en}`);
    if (!url.startsWith(`${SITE_URL}/en/`) && !en) esOnly.push(url);
}
if (pages.size !== EXPECTED_PAGES) failures.push(`indexable pages: ${pages.size}, expected ${EXPECTED_PAGES}`);
if (pairs.size !== EXPECTED_PAIRS) failures.push(`es/en pairs: ${pairs.size}, expected ${EXPECTED_PAIRS}`);
const esOnlySorted = [...esOnly].sort();
if (esOnlySorted.join(' ') !== [...ES_ONLY].sort().join(' '))
    failures.push(`es-only pages: [${esOnlySorted.join(', ')}], expected [${ES_ONLY.join(', ')}]`);

// Every page with its own card uses it.
for (const pageId of Object.keys(OG_IMAGES)) {
    if (!ogImagesUsed.has(`/images/og/${pageId}.jpg`)) failures.push(`no page uses /images/og/${pageId}.jpg (config/ogImages.json)`);
}

if (failures.length) {
    failures.forEach((line) => console.error(line));
    console.error(`${failures.length} SEO failure(s) in ${pages.size} indexable page(s).`);
    process.exit(1);
}
console.log(`OK: ${pages.size} pages`);
