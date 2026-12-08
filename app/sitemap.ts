import type { MetadataRoute } from 'next';
import { SITE_URL } from '@config/Seo';
import { INDEXABLE_PAGES, pageAlternates } from '@config/routes';

export const dynamic = 'force-static';

// /sitemap.xml: every indexable page with its hreflang alternates, the same ones as its <head>. See ops/docs/seo.md.
const sitemap = (): MetadataRoute.Sitemap =>
    INDEXABLE_PAGES.map(({ pageId, path }) => ({
        url: `${SITE_URL}${path}`,
        alternates: {
            languages: Object.fromEntries(
                Object.entries(pageAlternates(pageId)).map(([lang, alternate]) => [
                    lang,
                    `${SITE_URL}${alternate}`,
                ]),
            ),
        },
    }));

export default sitemap;
