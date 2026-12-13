import { SITE_URL, getSeo, getTeaches, ogImageOf } from '@config/Seo';
import { pagePath } from '@config/routes';
import { GamesTranslations } from '@config/translations/Games';
import { GeneralTranslations } from '@config/translations/General';
import { createAllGamesConfig } from '@hooks/useGamesConfig';

// Structured data (schema.org JSON-LD) per page (JUE-0028). Server files only, like config/Seo.ts: it reads every SEO
// row. Rendered by components/JsonLd.tsx. See ops/docs/seo.md.

type JsonLdNode = Record<string, unknown>;

const RULE_PAGES = ['accentuation', 'orthography', 'spelling'];
const ORG_ID = `${SITE_URL}/#organization`;
const ORGANIZATION_REF = { '@type': 'Organization', '@id': ORG_ID, name: 'Jueletrado' };

const absUrl = (pageId: string, locale: string): string => `${SITE_URL}${pagePath(pageId, locale)}`;
const websiteId = (locale: string): string => `${absUrl('home', locale)}#website`;

const gameTitle = (gameId: string, locale: string): string | undefined =>
    GamesTranslations.find((game) => game.id === gameId)?.title[locale as 'es' | 'en'];

const website = (locale: string): JsonLdNode => ({
    '@type': 'WebSite',
    '@id': websiteId(locale),
    name: 'Jueletrado',
    url: absUrl('home', locale),
    inLanguage: locale,
    publisher: { '@id': ORG_ID },
});

const organization = (): JsonLdNode => ({
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'Jueletrado',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icon-512.png`,
});

/** Home → section → current page; a section index is itself the last item (no `item` on the last one). */
const breadcrumb = (locale: string, section: 'games' | 'spellingRules', current?: string): JsonLdNode => {
    const { headerHome, headerGames, headerRules } = GeneralTranslations[locale];
    const sectionName = section === 'games' ? headerGames : headerRules;
    const items: { name: string; item?: string }[] = [
        { name: headerHome, item: absUrl('home', locale) },
        current ? { name: sectionName, item: absUrl(section, locale) } : { name: sectionName },
        ...(current ? [{ name: current }] : []),
    ];
    return {
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, ...item })),
    };
};

const gamesIndex = (locale: string): JsonLdNode[] => {
    const url = absUrl('games', locale);
    const { h1, description } = getSeo('games', locale);
    const games = createAllGamesConfig(locale);
    return [
        {
            '@type': 'CollectionPage',
            '@id': `${url}#collection`,
            url,
            name: h1,
            description,
            inLanguage: locale,
            isPartOf: { '@id': websiteId(locale) },
            mainEntity: { '@id': `${url}#games` },
        },
        {
            '@type': 'ItemList',
            '@id': `${url}#games`,
            numberOfItems: games.length,
            itemListElement: games.map((game, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: game.title,
                url: absUrl(game.id, locale),
            })),
        },
        breadcrumb(locale, 'games'),
    ];
};

const game = (gameId: string, title: string, locale: string): JsonLdNode[] => {
    const url = absUrl(gameId, locale);
    const { levelBeginner, levelIntermediate, levelAdvanced } = GeneralTranslations[locale];
    return [
        {
            '@type': ['Game', 'LearningResource'],
            '@id': `${url}#game`,
            name: title,
            description: getSeo(gameId, locale).description,
            url,
            image: `${SITE_URL}${ogImageOf(gameId).url}`,
            inLanguage: locale,
            isAccessibleForFree: true,
            learningResourceType: 'game',
            teaches: getTeaches(gameId, locale),
            // The word builder's level does not change the game (its about text), so it lists none.
            ...(gameId === 'wordBuilder'
                ? {}
                : { educationalLevel: [levelBeginner, levelIntermediate, levelAdvanced] }),
            numberOfPlayers: { '@type': 'QuantitativeValue', value: 1 },
            isPartOf: { '@id': websiteId(locale) },
        },
        breadcrumb(locale, 'games', title),
    ];
};

const article = (ruleId: string, locale: string): JsonLdNode[] => {
    const url = absUrl(ruleId, locale);
    const { h1, description } = getSeo(ruleId, locale);
    return [
        {
            '@type': 'Article',
            '@id': `${url}#article`,
            headline: h1,
            description,
            url,
            mainEntityOfPage: url,
            inLanguage: locale,
            image: `${SITE_URL}${ogImageOf(ruleId).url}`,
            author: ORGANIZATION_REF,
            publisher: ORGANIZATION_REF,
            isPartOf: { '@id': websiteId(locale) },
        },
        breadcrumb(locale, 'spellingRules', h1),
    ];
};

const graphOf = (pageId: string, locale: string): JsonLdNode[] => {
    if (pageId === 'home') return [website(locale), organization()];
    if (pageId === 'games') return gamesIndex(locale);
    if (pageId === 'spellingRules') return [breadcrumb(locale, 'spellingRules')];
    if (RULE_PAGES.includes(pageId)) return article(pageId, locale);
    const title = gameTitle(pageId, locale);
    if (title) return game(pageId, title, locale);
    throw new Error(`No JSON-LD for ${pageId} (${locale})`);
};

export const buildJsonLd = (pageId: string, locale: string) => ({
    '@context': 'https://schema.org',
    '@graph': graphOf(pageId, locale),
});

/** JSON for a `<script>` body: `<` escaped so a value can never close the tag. */
export const serializeJsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');
