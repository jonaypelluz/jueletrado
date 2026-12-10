# Jueletrado — índice de docs

Documentación del proyecto. **Índice por palabras clave**: encuentra el doc por los
términos que buscarías y lee **solo** ese fichero (nunca el set entero). Las keywords van
en español e inglés para que `grep` acierte en cualquier idioma.

| Keywords (ES+EN) | Doc | Qué contiene |
|---|---|---|
| comandos, commands, pipeline, word list, definiciones, definitions, crawler, crawl-output, JSONL, merge, words:build, buildWordData, chunks, LevelConfig, public/definitions, public/words, scripts, yarn script, tsx, diccionario, RAE, RAE_API_KEY, ops/scripts, dictionaryapi.dev, Merriam-Webster, MW_API_KEY, libros, books, words:from-book, frecuencia, frequency, audit, words:audit, blocklist, allowlist, level-counts, --strict, pool hash, baseline, recrawl, crawl:recrawl-es, crawl-progress, sense order, smoke, smoke:mobile, smoke:install, móvil, mobile, touch targets, PWA, instalar, install, manifest, webmanifest, icons, icons:build | [commands.md](commands.md) | Referencia del pipeline de palabras y definiciones: crawlers → JSONL staging → merge a `public/definitions/`; word lists como fuente de verdad. Smoke del sitio construido (juegos, auditoría móvil, instalación PWA) e iconos. |
| convenciones, conventions, game, juego, nuevo juego, new game, stack, Next.js, static export, SCSS, react-intl, hook, UI.tsx, file pattern, page template, Games.ts, GamesCards, GameCardPreConfig, GameCopy, config/games, gamesRoutes, GamesRoutes, GameLocales, isGameAvailable, registro, registration, ES-only, WordsService, getSessionWords, getFullWordSet, getWords, WordQuery, WordFilter, matchesQuery, WordRecord, flags, nivel, level formula, LEVEL_BANDS, freqRank, getDefinitions, getDefinition, getWordRecords, IndexedDB, DB_VERSION, WORDS_DATA_VERSION, data layer, WordGameProcessor, StorageKey, StorageService, WORD_GROUP_KEYS, tests, jest, keyParity | [game-conventions.md](game-conventions.md) | Convenciones de arquitectura para añadir/editar un juego: stack, patrón de ficheros por juego, registro (`gamesRoutes.ts`, `Games.ts`, `config/games/`), juegos ES-only, API del data layer (`WordsService`, `WordsContext`, utils), componentes UI compartidos y convenciones de test. |
| seo, SEO, sobre este juego, about this game, juegos relacionados, related games, practica con, GameAbout, PracticeLinks, enlaces internos, internal links, metadata, title, título, description, descripción, H1, canonical, hreflang, alternates, x-default, Open Graph, og:image, twitter card, social card, imagen OG, og:build, buildPageMetadata, Seo.ts, getSeo, metadataBase, lang, html lang, setHtmlLang, seo:check, checkPages, noindex, 404 | [seo.md](seo.md) | Metadatos por página: `config/Seo.ts` (title / description / H1 por página e idioma), `buildPageMetadata`, hreflang es/en, `lang="en"` en `/en/*` (reescritura post-build), imagen OG genérica y el checker `yarn seo:check` de `out/`. |

## Convenciones para estos docs
- Un tema por fichero. Al añadir un doc, añade arriba una fila con keywords (ES + EN).
- Cada doc corto y factual — describe *este* repo, no teoría general.
- Las referencias a código apuntan a rutas reales (`games/…`, `config/…`, `services/…`) para que sigan siendo clicables.
- Las reglas de git y de flujo de trabajo (ramas, commits, push) viven en las reglas globales de jon-ai (`~/.claude/CLAUDE.md`, `/defaults/*.md`), no en estos docs.

## Reglas del repo
- Gestor de paquetes: **yarn**, nunca npm (`yarn.lock` es el lockfile; npm generaría `package-lock.json`).
- Nunca stagear ni commitear `next-env.d.ts` (autogenerado por Next.js, ya en `.gitignore`). `next.config.js` sí es parte del repo.
