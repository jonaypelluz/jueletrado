# SEO — per-page metadata, hreflang, lang, social card

Every indexable page (36: 19 es, 17 en) exports static Next `metadata` from its server `page.tsx`; the exported HTML
in `out/` carries its own title, description, canonical, hreflang, Open Graph and Twitter tags, and hydration does
not overwrite them.

## `config/Seo.ts`

- `SeoPages[locale][pageId]` = `{ title, description, h1 }`. Page ids are the existing ones: game ids
  (`GamesRoutes`, `config/gamesRoutes.ts`), `ContentRoutes` ids (`home`, `games`, `spellingRules`, `spelling`,
  `accentuation`, `orthography`, `privacy`, `cookies`, `config/translations/Content.ts`) and `notFound`. Source of the
  copy: spike `ops/jobs/spikes/JUE-0022.md`, «Títulos, descripciones y H1 propuestos». Never name «Wordle».
- Limits: title ≤ 60, description ≤ 155 characters; both unique across pages.
- `getSeo(pageId, locale)` returns the row; throws `No SEO entry for <id> (<locale>)` when it is missing (the build
  fails).
- `buildPageMetadata(pageId, locale)` returns the full `Metadata`: `title`, `description`, `alternates.canonical`,
  `alternates.languages` (`es`, `en`, `x-default` = es), `openGraph` (`website`, `Jueletrado`, `es_ES` / `en_GB`, url,
  title, description, the OG image) and `twitter` (`summary_large_image`). It always sets every field: Next merges
  metadata shallowly per segment, so a missing one would inherit the root layout's.
- Paths come from `config/routes.ts` (`pagePath`, `pageAlternates`, built from `GamesRoutes` / `ContentRoutes`) with
  one trailing slash; `metadataBase` (`SITE_URL`, root `app/layout.tsx`) makes them absolute. A page whose en route
  equals its es route (ES-only game) gets no `en` alternate.
- **Import it only from server files** (`app/**/page.tsx`, `app/not-found.tsx`, `app/layout.tsx`). A `'use client'`
  import would ship every row to the browser. Pages pass the `h1` down as a prop.

## `config/routes.ts`

Client-safe (no SEO copy, no React), so `Footer` and `Providers` import it too. `routesOf(locale)` merges
`ContentRoutes` and `GamesRoutes` (`config/gamesRoutes.ts`, no game copy); `pagePath(id, locale)` (throws
`No route for <id> (<locale>)`); `isEsOnly(id)` (en route = es route); `pageAlternates(id)` (relative `es`,
`en` unless ES-only, `x-default` = es); `INDEXABLE_PAGES` (36: es entry per id, en entry unless ES-only);
`localeFromPath(pathname)` (`/en`, `/en/…` = `en`, else `es`); `otherLanguageHref(pathname)` (see Language
link).

The punctuation page lives at `/reglas-de-ortografia/signos-de-puntuacion/` and `/en/spelling-rules/punctuation/`
(page id `spelling`).

## Sitemap and robots

`app/sitemap.ts` (`force-static`) writes `out/sitemap.xml` from `INDEXABLE_PAGES`: one `<url>` per indexable page
(36) with its absolute `xhtml:link` alternates, the same as its `<head>` (`pageAlternates`). No `lastmod`,
`changefreq` or `priority`. Redirect pages and the 404 are not listed. `public/robots.txt` ends with
`Sitemap: https://jueletrado.com/sitemap.xml`.

## Language link

The footer shows a link to the same page in the other language (`a.locale-link`, `hrefLang`, the `LocalesConfig`
name; a missing entry throws), next to the language `<select>`, which stays. `otherLanguageHref(pathname)`: a paired
page links to its partner, an ES-only game to `/en/games/`, an unknown path to the other language's home. Clicking it
also calls `setLocale`. The header shows Games and Spelling rules in both languages.

## Moved pages

Static export has no 301s. The old URL keeps a server `page.tsx` (no `MainLayout`) with `metadata` = the target's
title, `robots: { index: false, follow: true }`, `alternates.canonical` = the new path (no languages), and renders
`<meta httpEquiv="refresh" content="0;url=<new path>">` (hoisted into `<head>`) plus a `<p>` with a plain `<a>` to
the new page. Example: `app/reglas-de-ortografia/deletreo/page.tsx`, `app/en/spelling-rules/spelling/page.tsx`.
`yarn seo:check` skips them (noindex).

## Adding a page or a game

1. Add the `es` row and, when the page has an English route, the `en` row to `SeoPages` (an ES-only game has no `en`
   row).
2. In the server `page.tsx`: `export const metadata = buildPageMetadata('<id>', '<locale>')` and pass
   `getSeo('<id>', '<locale>').h1` to the hero (a game: to `games/<gameId>/GamePage.tsx`, see
   [game-conventions.md](game-conventions.md)).
   Add `<JsonLd pageId="<id>" locale="<locale>" />` (a game: next to `<GameAbout>`; a new page kind also needs its case
   in `config/JsonLd.ts` and in `expectedTypes` of `scripts/seo/checkPages.mjs`). A game also needs its `Teaches` row
   in `config/Seo.ts` per locale.
3. `yarn build && yarn seo:check`; update `EXPECTED_PAGES` / `EXPECTED_PAIRS` / `ES_ONLY` / `EXPECTED_JSONLD_PAGES` / `ITEM_COUNTS` in
   `scripts/seo/checkPages.mjs`.
4. The sitemap entry and the footer language link come from the route tables, nothing to add. But
   `tests/config/routes.test.ts` and `tests/config/sitemap.test.ts` hardcode the counts (36 pages, 17 pairs, the 2
   ES-only games): bump them.

Hero H1: the game pages and `HomeContent` show the Seo `h1` while the context locale equals the route's
(`routeLocale` prop); when a returning user's stored locale differs, `WordsContext` switches the UI and the hero falls
back to the localised name (`gameConfig.title`, intl `mainTitle`). The 404 keeps its intl H1 (`errorTitle`); its
metadata is inline in `app/not-found.tsx` (`notFound` row, `robots: noindex, follow`, no canonical or alternates).

## About texts and internal links (`config/GameAbout.ts`)

- `GameAbout[locale][gameId]` = `{ text, related }`: the «Sobre este juego» / "About this game" paragraph
  (120–200 words, with the page's main keyword from the JUE-0022 keyword table) and 2–3 related game ids. An en list
  never names an es-only game. `HomeAbout[locale]`: the home paragraph. `RulePractice[locale][ruleId]`: the games a
  spelling rule page links to («Practica con…»); the English rule pages explain Spanish spelling, so they link to the
  Spanish games, marked "(in Spanish)"; `general: true` (punctuation: no game practises it) changes the heading to
  «Practica tu ortografía con…».
- Server-only, like `config/Seo.ts`. Rendered by the server components `components/GameAbout.tsx` (`GameAbout`,
  `SiteAbout`) and `components/PracticeLinks.tsx`. A game's server `page.tsx` passes `<GameAbout>` as children of its
  client `GamePage`, which renders it below the game area while the context locale equals the route's (same rule as
  the hero H1); the home does the same with `<SiteAbout>` after the cards. The rule pages render `<PracticeLinks>`.
- Facts in the texts come from each game's code (timers, counts, level windows in `games/<id>/config.ts`), not only
  its rules; example words must be playable at the level they are given for. Never name «Wordle».

## `<html lang>`

The root layout writes `<html lang="es">` on every page. `yarn build` runs `next build && node
scripts/seo/setHtmlLang.mjs`, which rewrites it to `lang="en"` in every `out/en/**/*.html` (idempotent; exits 1 when
`out/en/` is missing or a file has neither tag, e.g. Next changed how it writes `<html>`). `next dev` does not run it:
`/en/*` is served with `lang="es"` until hydration, when `DocumentHeadSync` (`components/IntlProviderClient.tsx`) sets
`lang` from the locale. `DocumentHeadSync` no longer touches the title or the description.

## OG images

`config/ogImages.json` maps a page id to its art (a PNG under `public/`): every game, `home`, `spelling`,
`accentuation` and `orthography`. Each of those pages gets its own card `public/images/og/<pageId>.jpg` (1200×630,
< 150 KB) as `og:image` and `twitter:image` (`ogImageOf` in `config/Seo.ts`): the art cropped to a 630×630 square on
the left, the «Jueletrado» wordmark on the brand's slanted blue band over black on the right, no language text (es
and en share it). The other pages (`games`, `spellingRules`, `cookies`, `privacy`) keep the generic
`public/images/og/default.png`: the wordmark on the band over black.

`yarn og:build` (`scripts/og/buildOgImage.mjs`) renders all of them with Chrome/Chromium like `yarn icons:build`,
stepping the JPEG quality down (85 → 35) until under 150 KB (1 KB = 1000 bytes); it exits 1 when a card stays over or its art did not
load. Commit the images (`default.png` only when its design changed: a re-render differs byte-wise).

## Structured data (JSON-LD)

32 indexable pages (17 es, 15 en) carry one `<script type="application/ld+json">` with
`{"@context":"https://schema.org","@graph":[...]}`; every URL absolute (`SITE_URL` + `pagePath`).

| Page (page id) | `@graph` |
|---|---|
| home (`home`) | `WebSite` (`@id` = locale home + `#website`) + `Organization` (`https://jueletrado.com/#organization`, logo `/icon-512.png`) |
| games index (`games`) | `CollectionPage` + `ItemList` (the cards of that locale: 11 es, 9 en, no es-only game on en) + `BreadcrumbList` |
| game (its game id) | `["Game","LearningResource"]` + `BreadcrumbList` |
| rule index (`spellingRules`) | `BreadcrumbList` |
| rule page (`accentuation`, `orthography`, `spelling`) | `Article` (author/publisher = the Organization, no dates) + `BreadcrumbList` |
| cookies, privacy, 404, redirect pages | none |

- Built by `buildJsonLd(pageId, locale)` in `config/JsonLd.ts` (server-only, like `config/Seo.ts`) from existing
  config: `getSeo`, `ogImageOf`, `pagePath`, `GamesTranslations`, `GeneralTranslations`, `createAllGamesConfig`. An
  unknown page id throws (the build fails). The server component `components/JsonLd.tsx` renders it:
  `<JsonLd pageId="<id>" locale="<locale>" />` in the server `page.tsx`.
- Game node: `name` = game title, `description` = Seo description, `image` = the `og:image`, `teaches` from
  `getTeaches(gameId, locale)` (`Teaches` in `config/Seo.ts`; throws when missing), `educationalLevel` = the three
  level labels (none on the word builder: its level does not change the game), `isAccessibleForFree: true`.
- BreadcrumbList: home (`headerHome`) → section (`headerGames` / `headerRules`) → current page (name only, no `item`);
  a section index is itself the last item.
- Never `aggregateRating`, `review`, `offers` or `FAQPage`: the site has no ratings, reviews, prices or FAQ.
- `serializeJsonLd` escapes `<` as `\u003c`, so no value can close the `<script>`.
- Rich Results Test / schema.org validator: manual, after deploy.

## `yarn seo:check`

`scripts/seo/checkPages.mjs` walks `out/**/index.html` after `yarn build` (exits 2 without `out/`):

- every file: no «wordle» (case-insensitive);
- pages with robots `noindex` (the 404) are skipped otherwise;
- per indexable page: non-empty title ≤ 60 and description ≤ 155; absolute canonical = the page's own URL;
  `og:title`, `og:description`, `og:url` (= canonical), `og:image` on `https://jueletrado.com`, present in `out/`
  and < 150 KB, `og:image:width` 1200 and `og:image:height` 630, `twitter:card=summary_large_image`;
  `<html lang>` `en` under `/en/`, else `es`; `x-default` = the `es` alternate; its own-locale alternate = its own URL; every alternate is an indexable page in `out/` that links back;
- across pages: unique titles and descriptions, 36 pages, 17 es/en pairs, exactly the 2 es-only games, every key of
  `config/ogImages.json` is the `og:image` (`/images/og/<pageId>.jpg`) of at least one page;
- body: every game page has a `.game-about` paragraph of 120–200 words and at least 2 links to other games; every
  rule page links to at least 1 game; both homes have the paragraph; every linked game is an indexable page.
- JSON-LD: a noindex page has none (checked before it is skipped); each indexable page has the `@graph` types of its
  kind in exactly one script that parses, no `</` in its body, no forbidden type or key; game node fields (url =
  canonical, image = `og:image`, inLanguage = `<html lang>`, 3 levels except the word builder); breadcrumb positions
  1..n, home → section → page; ItemList 11 es / 9 en, no es-only game on en; every breadcrumb and item url is an
  indexable page; 32 pages carry JSON-LD (`EXPECTED_JSONLD_PAGES`).

One line per failure and exit 1; `OK: 36 pages` when clean. CI runs it after `yarn build` in
`.github/workflows/feature.yml` and `deploy.yml` (not a Jest test: the test job has no `out/`).
