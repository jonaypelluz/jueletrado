/**
 * @jest-environment node
 */
import fs from 'fs';
import path from 'path';
import { buildPageMetadata } from '@config/Seo';
import { GamesTranslations } from '@config/translations/Games';
import { ContentTranslations } from '@config/translations/Content';
import { HOME_HERO_IMAGES } from '@config/HomeConfig';

const ROOT_DIR = path.join(__dirname, '..', '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const STYLES_DIR = path.join(ROOT_DIR, 'styles');
const OG_IMAGES_JSON = path.join(ROOT_DIR, 'config', 'ogImages.json');

const CARD_MAX_BYTES = 80 * 1024;
const BG_MAX_BYTES = 150 * 1024;

const publicFile = (src: string) => path.join(PUBLIC_DIR, src.replace(/^\//, ''));

// WebP container: "RIFF" <uint32 size> "WEBP".
const isWebp = (buf: Buffer) => buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';

// Why each image breaks its budget; empty when it is a WebP file in public/ under maxBytes.
const webpProblems = (srcs: string[], maxBytes: number): string[] =>
    srcs.flatMap((src) => {
        if (!src.endsWith('.webp')) return [`${src}: not .webp`];
        const file = publicFile(src);
        if (!fs.existsSync(file)) return [`${src}: missing in public/`];
        const buf = fs.readFileSync(file);
        if (!isWebp(buf)) return [`${src}: not a WebP file`];
        if (buf.length >= maxBytes) return [`${src}: ${buf.length} bytes >= ${maxBytes}`];
        return [];
    });

const readOgImages = (): Record<string, string> | null =>
    fs.existsSync(OG_IMAGES_JSON) ? (JSON.parse(fs.readFileSync(OG_IMAGES_JSON, 'utf8')) as Record<string, string>) : null;

describe('card and hero images', () => {
    test('every card and hero image is an existing WebP under 80 KB', () => {
        const srcs = [
            ...new Set([
                ...GamesTranslations.map((game) => game.imgSrc),
                ...ContentTranslations.es.map((item) => item.imgSrc),
                ...ContentTranslations.en.map((item) => item.imgSrc),
                ...HOME_HERO_IMAGES,
            ]),
        ];

        expect(srcs.length).toBeGreaterThanOrEqual(11);
        expect(webpProblems(srcs, CARD_MAX_BYTES)).toEqual([]);
    });
});

describe('game backgrounds', () => {
    test('every /games/ url() in styles points to an existing <id>Bg.webp under 150 KB', () => {
        const urls = fs
            .readdirSync(STYLES_DIR)
            .filter((file) => file.endsWith('.scss'))
            .flatMap((file) => [...fs.readFileSync(path.join(STYLES_DIR, file), 'utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)])
            .map((match) => match[1])
            .filter((url) => url.startsWith('/games/'));
        const srcs = [...new Set(urls)];

        expect(srcs.length).toBeGreaterThanOrEqual(11);
        expect(srcs.filter((src) => !/^\/games\/\w+Bg\.webp$/.test(src))).toEqual([]);
        expect(webpProblems(srcs, BG_MAX_BYTES)).toEqual([]);
    });
});

describe('OG images', () => {
    test('each page in config/ogImages.json gets its own 1200x630 JPEG in og and twitter metadata', () => {
        const ogImages = readOgImages();
        expect(ogImages).not.toBeNull();
        const entries = Object.entries(ogImages ?? {});
        // Every game plus home and the three rules pages has its own OG image (spec Behavior 1).
        const required = [...GamesTranslations.map((game) => game.id), 'home', 'spelling', 'accentuation', 'orthography'];
        expect(required.filter((pageId) => !Object.hasOwn(ogImages ?? {}, pageId))).toEqual([]);

        const actual = entries.map(([pageId, art]) => {
            const metadata = buildPageMetadata(pageId, 'es');
            const openGraphImages = (metadata.openGraph?.images ?? []) as unknown[];
            return {
                pageId,
                openGraph: openGraphImages[0],
                twitter: metadata.twitter?.images,
                artExists: fs.existsSync(publicFile(art)),
            };
        });
        const expected = entries.map(([pageId]) => ({
            pageId,
            openGraph: { url: `/images/og/${pageId}.jpg`, width: 1200, height: 630 },
            twitter: [`/images/og/${pageId}.jpg`],
            artExists: true,
        }));

        expect(actual).toEqual(expected);
    });

    test('a page without its own OG image keeps the default one', () => {
        const metadata = buildPageMetadata('games', 'es');

        expect(metadata.openGraph?.images).toEqual([{ url: '/images/og/default.png', width: 1200, height: 630 }]);
        expect(metadata.twitter?.images).toEqual(['/images/og/default.png']);
    });
});
