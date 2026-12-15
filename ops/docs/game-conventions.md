# Game conventions — stack, file pattern, data API, tests

Conventions every new game assumes. Read this before adding or editing a game. Git and
workflow rules live in the global jon-ai rules; the repo-specific rules (yarn, `next-env.d.ts`)
are in the [index](README.md#reglas-del-repo) — not repeated here. This doc is the
**architecture/data** reference.

## Stack

- Next.js 15, App Router, **static export** (`output: 'export'` in `next.config.js`). No `src/` — everything at repo root.
- TypeScript, SCSS (plain `.scss` in `styles/`, imported per-page; no CSS Modules).
- react-intl for general UI strings (`FormattedMessage`); game-specific copy in `config/games/<gameId>.ts`
  (description + rules), `config/translations/Games.ts` (cards) and `config/gamesRoutes.ts` (routes, locales).
- State: per-game hook owns ALL gameplay logic; `UI.tsx` is a pure render layer receiving the hook's return spread as props.
- Bilingual contract: every user-facing string must exist in both `es` and `en` catalogs (ES-only games are the documented exception, below).

## Per-game file pattern (copy `spellTower` as reference)

| File | Purpose |
|---|---|
| `games/<gameId>/use<GameId>.tsx` | `'use client'` hook with all state + logic |
| `games/<gameId>/UI.tsx` | `'use client'` render component, props = gameConfig + hook output |
| `games/<gameId>/GamePage.tsx` | `'use client'` page body shared by both routes: calls hook + `createGamesConfig(locale, <GameId>Copy)`, wraps in `MainLayout`, imports the game's SCSS, shows the SEO H1 |
| `config/games/<gameId>.ts` | the game's `<GameId>Copy: GameCopy` (`description`, `gameRules`, en + es), imported only by its `GamePage.tsx` |
| `app/juegos/<spanish-slug>/page.tsx` | ES route: server file, exports `metadata` and renders `GamePage` (see [seo.md](seo.md)) |
| `app/en/games/<english-slug>/page.tsx` | EN route, same server wrapper with `'en'` (locale from URL via `IntlProviderClient`) |
| `styles/<GameId>.scss` | game styles (PascalCase file name, e.g. `SpellTower.scss`) |
| `public/images/games/<gameId>.png` | card/hero source image (placeholder copy if no asset yet); the pages reference the `.webp` from `yarn images:build` |
| `public/games/<gameId>Bg.png` | game background source; `styles/<GameId>.scss` references the `<gameId>Bg.webp` from `yarn images:build` |

Page template (exact shape used by all existing games — see `games/spellTower/GamePage.tsx` and
`app/juegos/la-torre-de-la-ortografia/page.tsx`). The client body, `games/<gameId>/GamePage.tsx`:

```tsx
'use client';
import React from 'react';
import { <GameId>Copy } from '@config/games/<gameId>';
import GameUI from '@games/<gameId>/UI';
import use<GameId> from '@games/<gameId>/use<GameId>';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/<GameId>.scss';

interface <GameId>PageProps {
    h1: string;
    routeLocale: 'es' | 'en';
}

const <GameId>Page: React.FC<<GameId>PageProps> = ({ h1, routeLocale }) => {
    const { locale } = useWordsContext();
    const gameLogic = use<GameId>();
    const gameConfig = createGamesConfig(locale, <GameId>Copy);
    return (
        <MainLayout>
            {gameConfig && (
                <GameUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
        </MainLayout>
    );
};
export default <GameId>Page;
```

The route, a server file (never `'use client'`: it owns the metadata and keeps `config/Seo.ts` out of the bundle):

```tsx
import { buildPageMetadata, getSeo } from '@config/Seo';
import <GameId>Page from '@games/<gameId>/GamePage';

export const metadata = buildPageMetadata('<gameId>', '<locale>');

export default function Page() {
    return <<GameId>Page h1={getSeo('<gameId>', '<locale>').h1} routeLocale="<locale>" />;
}
```

The hero H1 is the Seo `h1` (it overrides `gameConfig.title`, used only by the `Hero` in `UI.tsx`); the cards keep
the game name. When the context locale differs from the route's, the hero falls back to `gameConfig.title`.

## Registration

Game config is split so no page ships the other games' copy: the layout (`WordsContext`, `config/routes.ts`) and
the card lists import only routes and cards; each game page imports only its own copy.

1. `config/gamesRoutes.ts`: in `GamesRoutes` add `<gameId>: '/juegos/<spanish-slug>'` under `es` and
   `<gameId>: '/en/games/<english-slug>'` under `en`; in `GameLocales` add `<gameId>: ['es', 'en']`.
2. `config/translations/Games.ts`: append a `GameCardPreConfig` to `GamesCards`: `id`,
   `imgSrc: '/images/games/<gameId>.webp'`, `title`, `subtitle` — both with `en` + `es` variants.
3. `config/games/<gameId>.ts`: `const <GameId>Copy: GameCopy = { id, description, gameRules }` (`gameRules`:
   `gameGoal`, `howToPlay[]`, `additionalRules[]`, `tips[]`), ALL with `en` + `es` variants; `export { <GameId>Copy }`.
   Add it to `tests/fixtures/gameCopies.ts` (`gamesConfig.test.ts` fails if a card has no copy there).
4. `config/Seo.ts`: add the game's `es` row and its `en` row (`title`, `description`, `h1`; see [seo.md](seo.md)),
   then update the counts in `scripts/seo/checkPages.mjs`.
5. Images: run `yarn images:build` (card and background WebP), add `"<gameId>": "images/games/<gameId>.png"` to
   `config/ogImages.json`, run `yarn og:build` (its OG card), and commit the generated images.

The home page game list is generated from `GamesCards` via `createAllGamesConfig` (`hooks/useGamesConfig.ts`) — no extra registration needed.

## ES-only games (accentFixer, syllableSplitter)

Mechanically Spanish-only. The mechanism already exists — do not re-implement it:
`GameLocales` in `config/gamesRoutes.ts` is the only owner of a game's locales; `isGameAvailable(gameId, locale)`
reads it. In `hooks/useGamesConfig.ts`, `createAllGamesConfig` hides the game in other locales and
`createGamesConfig` returns `null` (the page's `gameConfig &&` guards direct URL access).

For a new ES-only game:
- Set `<gameId>: ['es']` in `GameLocales` (`config/gamesRoutes.ts`).
- Create NO `app/en/...` route, and no `en` row in `config/Seo.ts` (the es route gets only `es` + `x-default`).
- Still provide `en` strings in the catalog (type requires them; keeps `tests/translations/keyParity.test.ts` passing).
- Point the `GamesRoutes.en` entry to the ES route so the type stays total; it is unreachable from UI due to the filter.

## Data layer API (use these, do not reinvent)

Games ask for words with a **query object**, never with positional arguments or their own filters.

### Word model (`WordRecord`, `models/types.ts`)

One record per word and locale, derived by the pure `utils/WordRecord.ts` (shared by the generator, the
client hydrator, `level-counts` and the tests):

| Field | Meaning |
|---|---|
| `word`, `locale` | The word as served, its locale. |
| `level` | Computed level (see formula). Informational; games filter on `levels`. |
| `levels` | Pool membership: always `[level]` (one level per word). |
| `freqRank` | 1-based line in `ops/scripts/frequency/wordfreq_<locale>.txt`, `null` when not in the corpus. |
| `length` | `word.length` (UTF-16 units, as the legacy filters). |
| `syllables`, `stressedSyllable` | es only: `syllabify(word).length` and the 0-based stressed syllable (acute accent; else vowel/n/s ending → penultimate, else last; monosyllable 0). `null` for en. |
| `firstLetter`, `lastLetter` | Lowercase, accent stripped (`ü` → `u`), `ñ` kept. |
| `letters` | The word's characters sorted. |
| `pos`, `senseCount` | Type of the first sense and number of senses in `public/definitions` (`null` / 0 without definitions). Senses are not stored; read them with `getDefinition(s)`. |
| `source` | `'wiktionary'` for an es word whose definition entry has `source: "wiktionary"` (imported by `words:import-wiktionary`); `'rae'` for an es word with senses and no `source`; `null` otherwise. For en `null` means "unknown" (filled later). |

`pos`, `senseCount` and `source` describe only a definition entry the games serve at the word's `level`
(an RAE entry always; a Wiktionary entry only from its own entry `level` up, the `getDefinitions` level rule).
An entry not served there counts as no entry: `pos` `null`, `senseCount` 0, `source` `null`. Each word is
in exactly one level, so it is judged at that level (`level`): today a beginner or
intermediate word with only a Wiktionary entry (all at `advanced`) has no `pos`, senses or `source`.
| flags (0/1) | `hasAccent` (`[áéíóú]`), `hasEnye`, `hasDieresis`, `hasTl`, `hasDiphthong`, `hasHiatus` (`vowelFeatures` in `utils/SyllableSplitter.ts`), `isPlural`, `isVerbForm` (approximate suffix heuristics against the locale word set; no game uses them yet), `isProperNoun` (the word is in `ops/scripts/words/proper_nouns_<locale>.txt`; proper nouns stay in the levels, a game drops them with `exclude: { isProperNoun: true }` or keeps only them by filtering `getWordRecords` on the flag; no game uses it yet). |

Flag bit order in chunks is `WORD_FLAGS` (the order above); a new flag goes at the end.

### Level formula (`computeLevel`)

- Ranked word: `freqRank ≤ LEVEL_BANDS[locale].beginner` → beginner, `≤ intermediate` → intermediate,
  else advanced. `LEVEL_BANDS` (`config/LevelConfig.ts`): 5000 / 30,000 for es and en (JUE-0017
  calibration, beginner 5000 by owner decision).
- Unranked word → advanced, whatever source lists (`ops/scripts/words/<locale>/<level>_words.txt`)
  contain it. Every word is in exactly one level (`levels` = `[level]`).
- Each source list holds exactly the words served at its level (JUE-0018 re-filed them;
  `wordDataSync.test.ts` checks it). A word added to another list is still served at its computed level:
  `words:build` reports it as an override (ranked) and the sync test fails until it is moved.
  `words:sort-by-frequency` still defaults to the old 3000 / 10,000 cut-offs and keeps unranked words in their current level: pass
  `--beginner-limit 5000 --intermediate-limit 30000 --move-unknown` (without `--move-unknown` an unranked
  beginner/intermediate word stays put and `wordDataSync.test.ts` fails).

### Query API (`@services/WordsService`)

`WordFilter = { level?, minLen?, maxLen?, exclude?: { <flag>: true }, minSyllables? }`;
`WordQuery = WordFilter & { locale, level, count }` (`level` required). Matching is the pure `matchesQuery` in
`utils/WordQuery.ts`: `level` is membership in `record.levels`; `minLen`/`maxLen` are inclusive with no
implicit minimum; `exclude` rejects records whose flag is 1; `minSyllables` needs a known count.

- `getWords(query, setError?)` → `string[]` — uniform sample without replacement of `min(count, matches)`
  words. Populates the level first when IndexedDB does not hold its last served position
  (`checkIfPopulated`, see "Populated check"). Missing or invalid level → `setError(Error('Invalid level specified'))` and `[]`.
- `getSessionWords(key, sessionSize, query, setError, refetchThreshold?)` → `string[]` — draws N words
  from a persistent localStorage pool and refetches in the background with the same query (spellTower,
  wordsRain, wordFinder, accentFixer, letterMatcher, syllableSplitter). Takes the base `StorageKey`; the pool
  lives under `<BASE>:<locale>:<level>` built from the query (e.g. `WORDS_FINDER:en:beginner`), so another
  locale's or level's pool reads as empty. Before drawing it drops the stored words outside the query's
  `minLen`/`maxLen` (`word.length`, as `matchesQuery`; only length is checked); it fetches synchronously
  only when the filtered pool is empty, and saves back only in-window words.
  Spell tower, words rain and word finder draw a new batch at each game end and on a level or locale change
  (which also ends a running game); words rain shuffles each batch (`utils/Shuffle.ts`).
  Spell tower and accent fixer draw repeatedly per game (up to 10 draws, `utils/SessionDraw.ts`) until the
  round target; words rain drops words without a misspelling.
  `getSessionWords(StorageService.WORDS_FINDER, 10, { locale, level, count: 60, minLen: 3, maxLen: 4 }, setError, 20)`
- `getWordRecords(words, locale)` → `WordRecord[]` in input order, unknown words dropped — for filters on
  record fields after a draw (syllableSplitter re-applies `SYLLABLE_QUERY` + `isPlayable`).
- `getFullWordSet(locale, setError?, setLoadingProgress?)` → `Set<string>` — every word of the locale,
  to validate words/variants. Populates IndexedDB on first call (slow first time → show loading UI, see
  spellTower's `isLoadingWords` + `setLoadingProgress`).
- `getDefinitions({ locale, firstLetter, minSenses?, minLen?, level? })` → the letter file
  (`/definitions/<locale>/<letter>_definitions.json`, `Record<word, WordEntry>`) filtered by sense count
  and character length (`filterDefinitions`), `null` when it cannot be fetched (definitionMaster,
  spellingBee, crossWordPuzzle). `level` (the game level) drops a `source: 'wiktionary'` entry whose
  `level` is above it (cumulative: beginner gets beginner Wiktionary words, advanced gets all; the import
  writes every Wiktionary entry at `advanced`, so beginner and intermediate get none today); RAE
  entries and an unknown level are never filtered. A known `level` also keeps only the entries of its
  frequency band: `wordLevel === level` (`WordEntry.wordLevel`, the `computeLevel` of the word's rank,
  written on every entry by `yarn words:build`), a Wiktionary entry's band raised to its own `level` (an
  advanced-only entry plays at advanced only). An entry without `wordLevel` (stale data) is kept. The
  three definition games pass `gameLevel`, so beginner plays the most frequent words, advanced the rarest.
  For a locale of `ADVANCED_DEFINITION_LOCALES` (es), only level `advanced` also fetches
  `/definitions/<locale>/<letter>_definitions_advanced.json` (advanced Wiktionary entries) and merges it
  after the main file (a word in both keeps the main copy); beginner, intermediate and an unset level fetch
  only the main file.
  A 404 on the advanced file is empty, not an error; any other failure is logged and read as empty.
- `getDefinition(word, locale)` → the word's `WordEntry` from its base-letter file (`ñ` → `n`), then from
  that letter's advanced file when the word is not in the main one, or `null`.

Static game queries live in the game's `config.ts` as `WordFilter` objects (`WORD_LENGTH_BY_LEVEL`,
`LEVEL_FETCH_OPTIONS`, `SYLLABLE_WINDOW` / `SYLLABLE_QUERY`, `SEED_QUERY`), and `WORD_GROUP_FETCH_CONFIG`
(`config/WordGroupConfig.ts`) holds `{ key, count, query }` per group, `query` per level
(`Record<level, WordFilter>`, read from the games' own config objects: wordFinder `WORD_LENGTH_BY_LEVEL`,
accentFixer / letterMatcher `LEVEL_FETCH_OPTIONS`, syllableSplitter `SYLLABLE_WINDOW`; `minLen: 4` at every
level for tower, rain and daily). `fetchConfig(key)` returns one group; prefetch uses `group.query[level]`. `words:level-counts` builds every pool from these same objects, so a change shows up there.

### Served data and IndexedDB

- `yarn words:build` writes `public/words/<locale>/<level>_<n>.json`:
  `{ version: 2, locale, level, fields, rows }`, fields `word, freqRank, levels, flags, syllables,
  stressedSyllable, pos, senseCount, source`; `levels` and `flags` are bitmasks (beginner 1,
  intermediate 2, advanced 4); trailing null/0 fields are trimmed; the remaining fields are recomputed
  by `hydrateRow`. Each word is in one level file.
- Chunking is per locale + level (≤ 100k rows), not per letter: populating a level needs every letter
  anyway (sampling and the full word set), and per-letter files cost more for the same rows (es beginner
  25 files / 35.0 KB gz vs 1 file / 27.3 KB gz; es advanced 27 files / 2.93 MB gz vs 7 files / 2.93 MB gz;
  en beginner 25 files / 28.2 KB gz vs 1 / 22.1 KB gz). The beginner level stays a single ~140 KB fetch.
- IndexedDB `jueletrado-db` version 2: two stores per locale. `words_<locale>` (keyPath `word`, no
  index) holds `{ word, row }`: the key and the served chunk row (levels in its mask);
  `getRecords` / `getWordRecords` hydrate it back to a full `WordRecord` (`hydrateRow`), so the cheap
  fields are not stored. `positions_<locale>` (out-of-line keys) keeps each served level file as its words
  in order at `[level, start]` (`start` = the file's first position, a multiple of `WORD_CHUNK_ROWS`,
  100,000). `putChunk` writes each word once into the words store, in transactions of 10,000 rows (one
  transaction per 100k-row chunk took 70–117 s and sometimes hit `QuotaExceededError`), then the file's
  word list in one put, last. A first load is one put per word, as in v1 (the earlier `[level, i]` → word
  layout was two, the cause of the ~2.5× first populate). The
  spec's five indexes (`level`, `length`, `firstLetter`, `freqRank`, `hasTl`) were dropped before
  shipping because QA measured them (with full records) at 2.8× the v1 cold load and 218 MB for es;
  a multiEntry `levels` index followed them because Chromium walks an index cursor (`advance`) and a
  range count linearly: QA measured advanced-level draws at 6–60× slower than v1's `get(randomKey)`.
  Measured cost of the earlier `[level, i]` layout (QA, Chromium, fresh profile, full es populate): first
  full populate ~2.5× v1 (~470 s vs ~183 s) and ~1.8× the storage (~75 MB vs ~42 MB); the per-file word
  lists halve the puts of that populate. Add an index back only together with a query that uses it. The full word set reads the words store
  keys. The upgrade from v1 deletes the `words_level_*` stores; while a tab still holding v1 blocks it,
  `initDB` waits instead of failing, `dbService.onBlockedChange` sets `WordsContext.dbBlocked`, and the
  loading banner / screen ask to close that tab (`dbUpgradeBlocked`); the page goes on once it closes.
- Populated check: a level is populated when the level file holding its last served position
  (`minimumPopulatedCount - 1`) is stored in full (one keyed `get` of `[level, start]`, cached per locale +
  level + count). Populate stores the chunks in order, each file's word list last, and stops at the first
  failing one.
- Sampling: a level draw takes a uniform sample without replacement of the served positions
  `[0, minimumPopulatedCount)` (lazy Fisher–Yates over a Map of swapped indices), reads them in
  batches of 256 (`getWordsAt`: each position's word from its level file, read once and kept in memory
  until the stores change, then the records by word) and keeps the matches until
  `count` are found or the positions run out. Cost grows with `count / match rate`: today's queries
  match most words, but a query matching fewer than `count` words reads every position of the level
  (~2,600 batches on es advanced), so keep game queries dense.
- `StorageService.WORDS_DATA_VERSION` (persistent): the stamp `<chunk format>:<hash of the served chunks>`
  (`config/WordsDataVersion.ts`, written by `yarn words:build`; `wordDataSync.test.ts` fails if it is stale).
  `WordsContext` calls `migrateWordsData()` on hydrate: when the stored stamp differs (the v1 layout, or
  chunks changed since they were loaded) it clears `LEVELS_POPULATED`, the word queues (`WORD_GROUP_KEYS`)
  and the IndexedDB word stores (`clearWordStores`, behind the DB lock so loads wait for it), keeps every
  setting (locale, level, daily word, best scores), and writes the new stamp only once the stores are empty.

From `@store/WordsContext` (via `useWordsContext()`): `{ locale, gameLevel, error, setError, setLoading, setLoadingProgress }`. `gameLevel` ∈ `'beginner' | 'intermediate' | 'advanced'` (`config/LevelConfig.ts`).

### Other rules

New storage keys: add to the `StorageKey` union AND the static map in `store/StorageService.ts`. If the game's word pool should be prefetched on level selection, also append to `WORD_GROUP_FETCH_CONFIG` and `WORD_GROUP_KEYS` (both in `config/WordGroupConfig.ts`). `WORDS_DAILY` is the exception: it stays in `WORD_GROUP_FETCH_CONFIG` only for the word-of-the-day query (`loadDailyWordForLocale` draws one beginner word with it and stores it under `SELECTED_DAY_WORD:<locale>`, 24h), and is not in `WORD_GROUP_KEYS`, so it is neither prefetched nor checked by `areWordGroupsCached(locale, level)`. Pools are stored under scoped keys (`StorageService.scopedKey(key, locale, level)`); `clearWordGroupCaches()` wipes every `WORD_GROUP_KEYS` key plus `WORDS_DAILY` with `StorageService.removeScoped` (the global key and every `<key>:…`), for every locale and level — never put data that must persist (e.g. best scores) there.

Word-processing utils:
- `utils/WordGameProcessor.ts` — `processWord(word)` (misspelled variants via `config/ChangeRules.ts`), `processWordWithAccent(word)` (accent variants), `filterWordsByLetters(letters, allWords)`. Constructor: `new WordGameProcessor(locale, wordSet)` — `wordSet` used to reject variants that are real words.
- `config/AccentRules.ts` — `NonAccentedVowels` (`a→á`...), `AccentedVowels` (`á→a`...).
- Per-level letters without definitions: `LETTERS_WITHOUT_DEFINITIONS[locale][level]` is generated by
  `yarn words:build` into `config/LettersWithoutDefinitions.ts` (`scripts/words/definitionLetters.ts`): a
  letter is in the set when definitionMaster's pool for it at that level (the level's band,
  `MIN_DEFINITIONS_BY_LEVEL` senses, a clue that does not reveal the headword; no lemma collapse) has fewer
  than `TOTAL_QUIZ_DEFINITIONS` (5) words. Never edit it by hand; `wordDataSync.test.ts` fails on drift.
  definitionMaster (`isLetterDisabled`) and spellingBee read it through `lettersWithoutDefinitions(locale,
  gameLevel)` (`config/DefinitionConfig.ts`; an unknown level uses the advanced set); spellingBee shares
  definitionMaster's set, so it may skip a letter it alone could serve. `words:level-counts` reads it per level.
- `config/DefinitionConfig.ts` (`DEFINITION_LETTERS`, `LETTERS_WITHOUT_DEFINITIONS`) and `utils/DefinitionPicker.ts` (`getDefinitionForLevel`, `formatDefinition`, `clueDefinitionsForLevel`, `definitionKey`, `buildQuizOptions`, `collapseSharedSenses`, `crosswordKey`, `mergeCrosswordClues`) — shared by definition-based games (definitionMaster, spellingBee, crossWordPuzzle); reuse them instead of copying. definitionMaster and spellingBee collapse a letter file to one word per shared first sense (`collapseSharedSenses`: the lemma, not «abrió» next to «abrir») before picking words; crossWordPuzzle merges the senses of words that strip to the same key (`mergeCrosswordClues`: «papá» and «papa» both under `papa`).
- A clue never gives the answer away: definitionMaster and crossWordPuzzle keep only the senses of `clueDefinitionsForLevel` (the level's senses minus those containing the headword, `revealsWord` from `utils/SpellingComparer.ts`) and skip a word with none left; spellingBee does the same through `isUsableClue`. No data is deleted; `words:level-counts` counts the pools the same way (it does not apply the lemma collapse).
- `hooks/useWordProcessor.ts` — hook wrapper around WordGameProcessor.

### Timers, speed and levels

Per-level values live in the hook as `Record<level, number>` constants (wordChain `TURN_TIME` pattern); an
unknown level uses the intermediate value (wordsRain: speed 1).

| Game | Constant | beginner / intermediate / advanced |
|---|---|---|
| spellTower | `GAME_TIME` | 45 / 30 / 22 s |
| accentFixer | `GAME_TIME` | 90 / 60 / 45 s |
| letterMatcher | `GAME_TIME` | 90 / 60 / 45 s |
| wordFinder | `GAME_TIMER` | 270 / 180 / 135 s |
| wordChain | `TURN_TIME` (per word) | 30 / 20 / 15 s |
| wordsRain | `START_SPEED` | 1 / 6 / 11, then +1 every 10 s (no level-up flash at the start) |

- The feedback pause after an answer (spellTower 600 ms, accentFixer and letterMatcher 800 ms) is outside the
  clock: `usePausableCountdown` (`hooks/usePausableCountdown.ts`) stops while `pendingResult` is set and resumes
  with the rest of the second it was in, so the pause neither consumes time nor gives it back.
  wordFinder has no pause: the next word costs no time.
- wordBuilder: the words to find are the candidates (valid words the round's letters build,
  `filterWordsByLetters` over the full word set) served at the game level or below (`isWithinLevel` on the
  `getWordRecords` level: beginner rank ≤ 5000, intermediate ≤ 30,000, advanced every word). With fewer than 5
  to find it draws the letters again, at most 10 times, then plays the draw with the most. Another candidate
  (above the level) is accepted and added to the found words; the count to find does not change.

The definitions/words data behind `WordsService` is produced by the pipeline in [commands.md](commands.md).

## Shared UI components

- `Hero` (`@components/Hero`) — game header: `image`, `title`, plus children.
- `GameRules` (`@components/GameRules`) — renders `gameConfig.gameRules` before the game starts.
- `WiktionaryCredit` (`@components/WiktionaryCredit`) — the CC BY-SA 4.0 §3(a) credit line ("Definiciones de Wikcionario, CC BY-SA 4.0", key `wiktionaryCredit`, linking to es.wiktionary.org and the licence). A game that shows definition text renders it under the definitions while at least one shown definition comes from an entry with `source: 'wiktionary'` (definitionMaster `showWiktionaryCredit`, crossWordPuzzle `showWiktionaryCredit`, spellingBee `clue.source`).
- `GameResults` (`@components/GameResults`) — shared end screen: `verdict` (rendered as `h2.results-verdict`), optional `listTitle`, `items` (`{ correct, content }`, each shown with a ✓/✗ `FeedbackMark`; the list renders even when empty), a «Jugar otra vez» / «Play again» button (`gamePlayAgain`) calling `onPlayAgain`, disabled by `isLoading`, and an optional root `className`. Used by spellTower, wordsRain, wordFinder, definitionMaster and crossWordPuzzle; show it only after a game has ended, never before the first one.
- `FeedbackMark` (`@components/FeedbackMark`) — non-colour hit/miss feedback: an `aria-hidden` ✓/✗ plus visually-hidden ", correcto/incorrecto" (`feedbackCorrect`/`feedbackIncorrect`), placed after the text it marks. A control that shows it also gets `aria-label={useFeedbackLabel()(text, correct)}` ("gato, correcto"); a colour class alone never signals a hit or a miss.
- Live regions: score and result go inside an `aria-live="polite"` element that is mounted before its content changes (an always-mounted wrapper that the results render into, or the score element itself). `GameResults` has no `aria-live` of its own (nested live regions announce twice). Countdown timers are not live.
- Start-button / countdown / stats overlay: copy from `games/spellTower/UI.tsx` and `games/wordFinder/UI.tsx`.

## Test conventions

- Jest + ts-jest + jsdom; testing-library (react, user-event, jest-dom). `fake-indexeddb` for DB-touching tests.
- Tests under `tests/` mirroring source: `tests/utils/X.test.ts`, `tests/games/hooks/use<GameId>.test.tsx`, `tests/games/ui/<GameId>UI.test.tsx`, `tests/config/gamesConfig.test.ts`.
- Path aliases (`@games/...`) work in tests (`jest.config.json` moduleNameMapper); SCSS is identity-obj-proxy'd.
- Hooks tested with `renderHook` from `@testing-library/react`; mock `@services/WordsService` and `@store/WordsContext` with `jest.mock`.
- Pure logic (algorithms) MUST be extracted into `utils/` so it is testable without React.
- `tests/translations/keyParity.test.ts` fails if a catalog entry misses a locale (incl. each game copy's `gameRules`
  in `tests/fixtures/gameCopies.ts`) — keep both locales filled.

## Text length budgets (`config/translations/Games.ts`, `config/games/<gameId>.ts`)

Measured on the static build (headless Chromium, es + en, 375 / 768 / 1280 px; JUE-0010). The home
and `/juegos` cards sit in a grid with `grid-auto-rows: 1fr`, so the **longest card subtitle sets the
height of every card**: one long subtitle stretches the whole list. Keep every game inside these
budgets, in both locales.

| Field | Where it shows | Budget | What it gives |
|---|---|---|---|
| `title` | card `h3` (16 px, uppercase) and game page `h1` | ≤ 27 characters | ≤ 2 lines on the card at 375 px (≈ 13 characters/line), 1 line at 1280 px |
| `subtitle` | card text under the title (13 px) | ≤ 55 characters, one sentence | ≤ 3 lines at 375 px (≈ 20 characters/line), ≤ 2 lines at 768 and 1280 px |
| `description` | game page header (`Hero`), next to the image | ≤ 120 characters | ≤ 4 lines at 375 px (220 px column), 3 at 768 px, ≤ 2 at 1280 px |
| `gameGoal` | rules screen | one sentence, ≤ 75 characters | ≤ 2 lines at 375 px |
| `howToPlay[]` | rules screen, bulleted | 3–5 steps, each ≤ 115 characters | ≤ 4 lines per step at 375 px |
| `additionalRules[]`, `tips[]` | rules screen, one line break per item | ≤ 3 items each, each ≤ 115 characters | ≤ 4 lines per item at 375 px |

Content rules that go with the budget:
- `subtitle` says what *this* game is; `description` says what you do and what you practise.
- Rules describe the real behaviour in the game's hook: timer, word count, scoring (scores are
  floored at 0), what counts as correct, how the game ends. Use the exact button labels from
  `config/translations/General.ts` (`Jugar` / `Start`, `Comprobar palabra` / `Check word`…).
- Measured at the time: the 375 px page is ~5 px wider than the viewport on every page (`main` and
  `footer` overflow); that is a layout issue, not a text one.
