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
 * Structured data (JSON-LD, JUE-0028): a noindex page (404, redirects) has no `application/ld+json` script; checked
 * before it is skipped. Every indexable page has the `@graph` types of its kind (home WebSite+Organization; games
 * index CollectionPage+ItemList+BreadcrumbList; game Game/LearningResource+BreadcrumbList; rule index BreadcrumbList;
 * rule page Article+BreadcrumbList; others none) in exactly one script that parses, and no `</` in its body. No
 * FAQPage/AggregateRating/Review type and no aggregateRating/review/offers key. Game node: name, description, teaches,
 * url = canonical, image = og:image, inLanguage = <html lang>, isAccessibleForFree, 3 educationalLevel (none on the
 * word builder). BreadcrumbList positions 1..n, last item without `item`, others absolute. ItemList: 11 es / 9 en
 * games, no es-only game on en. Every breadcrumb and item url is an indexable page; 32 pages carry JSON-LD.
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
const EXPECTED_JSONLD_PAGES = 32;
const GAMES_INDEX = ['/juegos/', '/en/games/'];
const RULE_INDEX = ['/reglas-de-ortografia/', '/en/spelling-rules/'];
const WORD_BUILDER = ['/juegos/constructor-de-palabras/', '/en/games/word-builder/'];
const FORBIDDEN_TYPES = ['FAQPage', 'AggregateRating', 'Review'];
const FORBIDDEN_KEYS = ['aggregateRating', 'review', 'offers'];
const ITEM_COUNTS = { '/juegos/': 11, '/en/games/': 9 };
const GAME_TYPE = 'Game+LearningResource';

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
const jsonLdUrls = []; // [page url, breadcrumb or ItemList url] to check against indexable pages
let jsonLdPages = 0;

/** Expected `@graph` types of a page path, a multi-type node as `A+B`; [] when it has no JSON-LD. */
const expectedTypes = (pagePath) => {
    if (HOME_PAGE.test(pagePath)) return ['WebSite', 'Organization'];
    if (GAMES_INDEX.includes(pagePath)) return ['CollectionPage', 'ItemList', 'BreadcrumbList'];
    if (GAME_PAGE.test(pagePath)) return [GAME_TYPE, 'BreadcrumbList'];
    if (RULE_INDEX.includes(pagePath)) return ['BreadcrumbList'];
    if (RULE_PAGE.test(pagePath)) return ['Article', 'BreadcrumbList'];
    return [];
};

const typeOf = (node) => [node?.['@type']].flat().join('+');

/** Every key and @type value anywhere in the data, for the forbidden lists. */
const walkJson = (value, visit) => {
    if (Array.isArray(value)) return value.forEach((v) => walkJson(v, visit));
    if (value && typeof value === 'object') {
        for (const [key, v] of Object.entries(value)) {
            visit(key, v);
            walkJson(v, visit);
        }
    }
};

/** JSON-LD checks of one indexable page (AC 1–5). */
const checkJsonLd = (url, scripts, { canonical, ogImage, lang }) => {
    const pagePath = url.slice(SITE_URL.length);
    const expected = expectedTypes(pagePath);
    if (!expected.length) {
        if (scripts.length) fail(url, `${scripts.length} JSON-LD script(s), expected none`);
        return;
    }
    if (scripts.length !== 1) {
        fail(url, `${scripts.length} JSON-LD script(s), expected 1`);
        return;
    }
    jsonLdPages += 1;
    const body = scripts[0].innerHTML;
    if (body.includes('</')) fail(url, 'JSON-LD body contains «</» (unescaped)');
    let data;
    try {
        data = JSON.parse(body);
    } catch (error) {
        fail(url, `JSON-LD does not parse: ${error.message}`);
        return;
    }
    if (data['@context'] !== 'https://schema.org') fail(url, `JSON-LD @context is ${data['@context']}`);
    const graph = Array.isArray(data['@graph']) ? data['@graph'] : [];
    const types = graph.map(typeOf);
    if (types.join(',') !== expected.join(','))
        fail(url, `JSON-LD @graph types [${types.join(', ')}], expected [${expected.join(', ')}]`);

    walkJson(data, (key, value) => {
        if (FORBIDDEN_KEYS.includes(key)) fail(url, `JSON-LD has forbidden key ${key}`);
        if (key === '@type' && [value].flat().some((t) => FORBIDDEN_TYPES.includes(t)))
            fail(url, `JSON-LD has forbidden type ${value}`);
    });

    const game = graph.find((node) => typeOf(node) === GAME_TYPE);
    if (game) {
        for (const key of ['name', 'description', 'teaches']) {
            if (typeof game[key] !== 'string' || !game[key].trim()) fail(url, `Game ${key} empty or missing`);
        }
        if (game.url !== canonical) fail(url, `Game url ${game.url} is not the canonical ${canonical}`);
        if (game.image !== ogImage) fail(url, `Game image ${game.image} is not og:image ${ogImage}`);
        if (game.inLanguage !== lang) fail(url, `Game inLanguage ${game.inLanguage} is not <html lang> ${lang}`);
        if (game.isAccessibleForFree !== true) fail(url, 'Game isAccessibleForFree is not true');
        if (WORD_BUILDER.includes(pagePath)) {
            if ('educationalLevel' in game) fail(url, 'Game educationalLevel present on the word builder');
        } else if (!Array.isArray(game.educationalLevel) || game.educationalLevel.length !== 3)
            fail(url, `Game educationalLevel ${JSON.stringify(game.educationalLevel)}, expected 3 levels`);
    }

    const breadcrumb = graph.find((node) => typeOf(node) === 'BreadcrumbList');
    if (breadcrumb) {
        const items = Array.isArray(breadcrumb.itemListElement) ? breadcrumb.itemListElement : [];
        // Home → section → page; a section index is itself the last item. Item 1 is the locale home, item 2 the
        // page's parent section.
        const isIndex = GAMES_INDEX.includes(pagePath) || RULE_INDEX.includes(pagePath);
        const expectedTrail = [`${SITE_URL}${lang === 'en' ? '/en/' : '/'}`];
        if (!isIndex) expectedTrail.push(url.replace(/[^/]+\/$/, ''));
        if (items.length !== expectedTrail.length + 1)
            fail(url, `BreadcrumbList has ${items.length} item(s), expected ${expectedTrail.length + 1}`);
        expectedTrail.forEach((expected, index) => {
            if (items[index] && items[index].item !== expected)
                fail(url, `BreadcrumbList item ${index + 1} is ${items[index].item}, expected ${expected}`);
        });
        items.forEach((item, index) => {
            if (item.position !== index + 1) fail(url, `BreadcrumbList item ${index + 1} has position ${item.position}`);
            if (!item.name) fail(url, `BreadcrumbList item ${index + 1} has no name`);
            if (index === items.length - 1) {
                if ('item' in item) fail(url, 'BreadcrumbList last item has an item url (should be the current page)');
            } else if (typeof item.item !== 'string' || !item.item.startsWith(`${SITE_URL}/`))
                fail(url, `BreadcrumbList item ${index + 1} url not absolute: ${item.item}`);
            else if (item.item === url) fail(url, `BreadcrumbList item ${index + 1} points to the page itself`);
            else jsonLdUrls.push([url, item.item]);
        });
    }

    const itemList = graph.find((node) => typeOf(node) === 'ItemList');
    if (itemList) {
        const items = Array.isArray(itemList.itemListElement) ? itemList.itemListElement : [];
        const expectedCount = ITEM_COUNTS[pagePath];
        if (items.length !== expectedCount || itemList.numberOfItems !== expectedCount)
            fail(url, `ItemList has ${items.length} items (numberOfItems ${itemList.numberOfItems}), expected ${expectedCount}`);
        if (new Set(items.map((item) => item.url)).size !== items.length) fail(url, 'ItemList has duplicate urls');
        items.forEach((item, index) => {
            if (item.position !== index + 1) fail(url, `ItemList item ${index + 1} has position ${item.position}`);
            if (lang === 'en' && ES_ONLY.includes(item.url)) fail(url, `ItemList lists es-only game ${item.url}`);
            if (typeof item.url !== 'string' || !item.url.startsWith(url) || item.url === url)
                fail(url, `ItemList item ${index + 1} url ${item.url} is not a game under ${url}`);
            if (!item.name) fail(url, `ItemList item ${index + 1} has no name`);
            jsonLdUrls.push([url, item.url]);
        });
    }
};
const ogImagesUsed = new Set(); // og:image paths, e.g. /images/og/home.jpg

for (const file of walk(OUT)) {
    const html = readFileSync(path.join(OUT, file), 'utf8');
    const url = ownUrl(file);
    if (/wordle/i.test(html)) fail(url, 'contains «wordle»');

    const root = parse(html);
    const jsonLdScripts = root.querySelectorAll('script').filter((s) => attr(s, 'type') === 'application/ld+json');
    const robots = meta(root, 'name', 'robots') ?? '';
    if (/noindex/i.test(robots)) {
        if (jsonLdScripts.length) fail(url, `noindex page has ${jsonLdScripts.length} JSON-LD script(s)`);
        continue;
    }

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

    checkJsonLd(url, jsonLdScripts, { canonical: canonicalHref, ogImage, lang });

    pages.set(url, { title, description, alternates, gameLinks });
}

// JSON-LD: breadcrumb and ItemList urls are indexable pages; page count.
for (const [url, href] of jsonLdUrls) {
    if (!pages.has(href)) fail(url, `JSON-LD url ${href} is not an indexable page in out/`);
}
if (jsonLdPages !== EXPECTED_JSONLD_PAGES)
    failures.push(`pages with JSON-LD: ${jsonLdPages}, expected ${EXPECTED_JSONLD_PAGES}`);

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
