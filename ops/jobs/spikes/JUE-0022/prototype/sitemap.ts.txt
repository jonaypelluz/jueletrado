import type { MetadataRoute } from 'next';

// Prototype (JUE-0022): static sitemap with es/en alternates; the real job builds the list from the route config.
export const dynamic = 'force-static';

const BASE = 'https://jueletrado.com';
const PAIRS: [string, string | null][] = [
    ['/', '/en/'],
    ['/juegos/', '/en/games/'],
    ['/juegos/abeja-deletreadora/', '/en/games/spelling-bee/'],
    ['/juegos/separador-de-silabas/', null],
];

export default function sitemap(): MetadataRoute.Sitemap {
    return PAIRS.flatMap(([es, en]) => {
        const languages: Record<string, string> = { es: BASE + es, 'x-default': BASE + es };
        if (en) languages.en = BASE + en;
        const entries: MetadataRoute.Sitemap = [{ url: BASE + es, alternates: { languages } }];
        if (en) entries.push({ url: BASE + en, alternates: { languages } });
        return entries;
    });
}
