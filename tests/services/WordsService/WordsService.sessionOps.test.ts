import 'core-js/stable/structured-clone';
import { waitFor } from '@testing-library/react';
import { LEVEL_FETCH_OPTIONS as ACCENT_WINDOWS } from '@games/accentFixer/config';
import { LEVEL_FETCH_OPTIONS as MATCHER_WINDOWS } from '@games/letterMatcher/config';
import { SYLLABLE_WINDOW } from '@games/syllableSplitter/config';
import { WORD_LENGTH_BY_LEVEL } from '@games/wordFinder/config';
import { WordFilter } from '@models/types';
import { dbService } from '@services/DBService';
import Logger from '@services/Logger';
import {
    areWordGroupsCached,
    clearWordGroupCaches,
    getSessionWords,
    isLevelPopulated,
    loadDailyWordForLocale,
    prefetchWordGroups,
} from '@services/WordsService';
import StorageService from '@store/StorageService';
import { resetLevelRows, setLevelRows } from '../../fixtures/levelConfigMock';
import { storeLevel } from '../../fixtures/storeLevel';
import { plainRecord } from '../../fixtures/wordRecords';

// Real dbService on the fake-indexeddb global (tests/settings/env-setup.ts), seeded with records;
// each level serves exactly the rows stored with storeLevel, so the seeded level counts as populated.
jest.mock('@config/LevelConfig', () => require('../../fixtures/levelConfigMock').levelConfigModule);

const FINDER_QUERY = { locale: 'es', level: 'beginner', count: 60, minLen: 4, maxLen: 9 };
const inFinderWindow = (word: string) => word.length >= 4 && word.length <= 9;
const inWindow = (word: string, { minLen, maxLen }: WordFilter) =>
    (minLen === undefined || word.length >= minLen) && (maxLen === undefined || word.length <= maxLen);

// Pools live under `<BASE>:<locale>:<level>` and the day word under `SELECTED_DAY_WORD:<locale>`;
// written and read here in StorageService's stored-item format.
const FINDER_ES_BEGINNER = 'WORDS_FINDER:es:beginner';
const putStored = (key: string, value: unknown, expireIn?: number) =>
    localStorage.setItem(key, JSON.stringify({ value, timestamp: Date.now(), expireIn }));
const readStored = <T>(key: string): T | null => {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as { value: T }).value : null;
};

/** Records of 3 to 10 letters, marked as a populated level. */
const SEEDED = ['sol', 'casa', 'perro', 'camino', 'ventana', 'caramelo', 'mariposa', 'chocolate', 'computador'];
const EN_SEEDED = ['house', 'table', 'chair'];
const seedLevels = async (levels: { locale: string; level: 'beginner' | 'intermediate'; words: string[] }[]) => {
    const populated: Record<string, Record<string, boolean>> = {};
    for (const { locale, level, words } of levels) {
        await storeLevel(locale, level, words.map((word) => plainRecord(word)));
        populated[locale] = { ...populated[locale], [level]: true };
    }
    StorageService.setItem(StorageService.LEVELS_POPULATED, populated);
};
const seedBeginner = () => seedLevels([{ locale: 'es', level: 'beginner', words: SEEDED }]);

/** A served v2 beginner chunk holding the given words. */
const chunkResponse = (locale: string, words: string[]) => ({
    ok: true,
    json: () =>
        Promise.resolve({
            version: 2,
            locale,
            level: 'beginner',
            fields: ['word', 'freqRank', 'levels', 'flags', 'syllables', 'stressedSyllable', 'pos', 'senseCount', 'source'],
            rows: words.map((word) => [word, null, 1]),
        }),
});

describe('WordsService session operations tests', () => {
    beforeEach(async () => {
        await dbService.deleteDatabase();
        resetLevelRows();
        jest.spyOn(Logger, 'log').mockImplementation(() => {});
        jest.spyOn(Logger, 'info').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
        localStorage.clear();
    });

    // ─────────────────────────────────────────────────────────
    // clearWordGroupCaches
    // ─────────────────────────────────────────────────────────
    describe('clearWordGroupCaches', () => {
        test('removes the pools of every locale and level and the legacy global keys, keeping settings and best scores', () => {
            putStored(FINDER_ES_BEGINNER, ['casa']);
            putStored('WORDS_TOWER:en:intermediate', ['house']);
            putStored('WORDS_SYLLABLE:es:advanced', ['caramelo']);
            putStored('SELECTED_DAY_WORD:es', 'hola');
            StorageService.setItem(StorageService.WORDS_FINDER, ['legacy']);
            StorageService.setItem(StorageService.WORDS_DAILY, ['legacy']);
            StorageService.setItem(StorageService.LOCALE, 'es');
            StorageService.setItem(StorageService.LEVELS_POPULATED, { es: { beginner: true } });
            StorageService.setItem(StorageService.WORD_CHAIN_BEST, { es: { beginner: 7 } });

            clearWordGroupCaches();

            expect(readStored(FINDER_ES_BEGINNER)).toBeNull();
            expect(readStored('WORDS_TOWER:en:intermediate')).toBeNull();
            expect(readStored('WORDS_SYLLABLE:es:advanced')).toBeNull();
            expect(StorageService.getItem(StorageService.WORDS_FINDER)).toBeNull();
            expect(StorageService.getItem(StorageService.WORDS_DAILY)).toBeNull();
            expect(readStored('SELECTED_DAY_WORD:es')).toBe('hola');
            expect(StorageService.getItem(StorageService.LOCALE)).toBe('es');
            expect(StorageService.getItem(StorageService.LEVELS_POPULATED)).toEqual({ es: { beginner: true } });
            expect(StorageService.getItem(StorageService.WORD_CHAIN_BEST)).toEqual({ es: { beginner: 7 } });
        });
    });

    // ─────────────────────────────────────────────────────────
    // isLevelPopulated
    // ─────────────────────────────────────────────────────────
    describe('isLevelPopulated', () => {
        test('returns false when nothing is stored', () => {
            expect(isLevelPopulated('beginner', 'es')).toBe(false);
        });

        test('returns true for a stored level and false for an unstored one', () => {
            StorageService.setItem(StorageService.LEVELS_POPULATED, { es: { beginner: true } });

            expect(isLevelPopulated('beginner', 'es')).toBe(true);
            expect(isLevelPopulated('intermediate', 'es')).toBe(false);
        });
    });

    // ─────────────────────────────────────────────────────────
    // getSessionWords
    // ─────────────────────────────────────────────────────────
    describe('getSessionWords', () => {
        test('draws the session from a full pool and saves the remainder without querying the database', async () => {
            const pool = Array.from({ length: 50 }, (_, i) => `word${i}`);
            putStored(FINDER_ES_BEGINNER, pool);
            const initDB = jest.spyOn(dbService, 'initDB');

            const result = await getSessionWords(StorageService.WORDS_FINDER, 10, FINDER_QUERY, jest.fn(), 20);

            expect(result).toEqual(pool.slice(0, 10));
            expect(readStored(FINDER_ES_BEGINNER)).toEqual(pool.slice(10));
            expect(initDB).not.toHaveBeenCalled();
        });

        test('an empty pool is filled from the database with the query', async () => {
            await seedBeginner();

            const result = await getSessionWords(StorageService.WORDS_FINDER, 3, FINDER_QUERY, jest.fn(), 1);

            expect(result).toHaveLength(3);
            result.forEach((word) => expect(inFinderWindow(word)).toBe(true));
        });

        test('a pool below the threshold is topped up in the background with words matching the query', async () => {
            await seedBeginner();
            putStored(FINDER_ES_BEGINNER, ['uno1', 'dos2', 'tres', 'cuat', 'cinc']);

            const result = await getSessionWords(StorageService.WORDS_FINDER, 2, FINDER_QUERY, jest.fn(), 20);

            expect(result).toEqual(['uno1', 'dos2']);
            const matches = SEEDED.filter(inFinderWindow);
            await waitFor(() => expect(readStored<string[]>(FINDER_ES_BEGINNER)).toHaveLength(3 + matches.length));
            const refetched = readStored<string[]>(FINDER_ES_BEGINNER)!.slice(3);
            expect([...refetched].sort()).toEqual([...matches].sort());
        });

        test('back-to-back draws below the threshold top the pool up once, not once per draw', async () => {
            await seedBeginner();
            putStored(FINDER_ES_BEGINNER, ['uno1', 'dos2', 'tres', 'cuat', 'cinc']);

            await getSessionWords(StorageService.WORDS_FINDER, 1, FINDER_QUERY, jest.fn(), 20);
            await getSessionWords(StorageService.WORDS_FINDER, 1, FINDER_QUERY, jest.fn(), 20);

            const matches = SEEDED.filter(inFinderWindow);
            await waitFor(() => expect(readStored<string[]>(FINDER_ES_BEGINNER)).toHaveLength(3 + matches.length));
            await new Promise((resolve) => setTimeout(resolve, 50));
            expect(readStored<string[]>(FINDER_ES_BEGINNER)).toHaveLength(3 + matches.length);
        });

        test('drops stored words outside the query length window before drawing, and saves only in-window words', async () => {
            putStored(FINDER_ES_BEGINNER, ['sol', 'casa', 'computador', 'perro', 'ab', 'ventana']);

            const result = await getSessionWords(StorageService.WORDS_FINDER, 2, FINDER_QUERY, jest.fn(), 0);

            expect(result).toEqual(['casa', 'perro']);
            expect(readStored(FINDER_ES_BEGINNER)).toEqual(['ventana']);
        });

        test('a pool drawn for es is not returned for the en locale', async () => {
            await seedLevels([
                { locale: 'es', level: 'beginner', words: SEEDED },
                { locale: 'en', level: 'beginner', words: EN_SEEDED },
            ]);
            await getSessionWords(StorageService.WORDS_FINDER, 1, FINDER_QUERY, jest.fn(), 0);

            const result = await getSessionWords(StorageService.WORDS_FINDER, 2, { ...FINDER_QUERY, locale: 'en' }, jest.fn(), 0);

            expect(result).toHaveLength(2);
            result.forEach((word) => expect(EN_SEEDED).toContain(word));
        });
    });

    // ─────────────────────────────────────────────────────────
    // prefetchWordGroups / areWordGroupsCached
    // ─────────────────────────────────────────────────────────
    describe('prefetchWordGroups', () => {
        const GAME_WINDOWS = [
            { key: StorageService.WORDS_FINDER, windows: WORD_LENGTH_BY_LEVEL },
            { key: StorageService.WORDS_ACCENT, windows: ACCENT_WINDOWS },
            { key: StorageService.WORDS_MATCHER, windows: MATCHER_WINDOWS },
            { key: StorageService.WORDS_SYLLABLE, windows: SYLLABLE_WINDOW },
        ];
        const ROWS = (['beginner', 'intermediate'] as const).flatMap((level) =>
            GAME_WINDOWS.map(({ key, windows }) => ({ level, key, window: windows[level] as WordFilter })),
        );

        test.each(ROWS)('$level $key holds only words inside the game window for that level, and its first session too', async ({ level, key, window }) => {
            // Records are keyed by word: the same records serve both levels.
            const records = SEEDED.map((word) => plainRecord(word, { levels: ['beginner', 'intermediate'] }));
            await storeLevel('es', 'beginner', records);
            await storeLevel('es', 'intermediate', records);
            StorageService.setItem(StorageService.LEVELS_POPULATED, { es: { beginner: true, intermediate: true } });

            await expect(prefetchWordGroups(level, 'es', jest.fn())).resolves.toBe(true);

            const pool = readStored<string[]>(`${key}:es:${level}`) ?? [];
            expect(pool.length).toBeGreaterThan(0);
            pool.forEach((word) => expect(inWindow(word, window)).toBe(true));
            const session = await getSessionWords(key, 3, { locale: 'es', level, count: 60, ...window }, jest.fn(), 0);
            expect(session.length).toBeGreaterThan(0);
            session.forEach((word) => expect(inWindow(word, window)).toBe(true));
        });

        test('areWordGroupsCached reports the prefetched locale and level as cached, and another locale as not cached', async () => {
            await seedBeginner();
            await prefetchWordGroups('beginner', 'es', jest.fn());

            expect(areWordGroupsCached('es', 'beginner')).toBe(true);
            expect(areWordGroupsCached('en', 'beginner')).toBe(false);
        });

        test('keeps the remainder a game saved while the fetch was running', async () => {
            await seedBeginner();

            const prefetch = prefetchWordGroups('beginner', 'es', jest.fn());
            putStored(FINDER_ES_BEGINNER, ['casa']);
            await prefetch;

            expect(readStored(FINDER_ES_BEGINNER)).toEqual(['casa']);
        });
    });

    // ─────────────────────────────────────────────────────────
    // loadDailyWordForLocale
    // ─────────────────────────────────────────────────────────
    describe('loadDailyWordForLocale', () => {
        test('returns the stored daily word of the locale without loading anything', async () => {
            putStored('SELECTED_DAY_WORD:es', 'hola', 86400000);
            global.fetch = jest.fn();

            await expect(loadDailyWordForLocale('es')).resolves.toBe('hola');
            expect(global.fetch).not.toHaveBeenCalled();
        });

        test('draws a word of at least 4 letters from the beginner chunk and stores it for the locale for 24h', async () => {
            setLevelRows('es', 'beginner', 4);
            global.fetch = jest.fn().mockResolvedValue(chunkResponse('es', ['a', 'ah', 'sol', 'casa']));
            jest.spyOn(Math, 'random').mockReturnValue(0);
            const setItem = jest.spyOn(StorageService, 'setItem');

            const word = await loadDailyWordForLocale('es');

            expect(global.fetch).toHaveBeenCalledWith('/words/es/beginner_1.json');
            expect(word).toBe('casa');
            expect(setItem).toHaveBeenCalledWith('SELECTED_DAY_WORD:es', 'casa', 86400000);
        });

        test('an es day word does not answer for en, and en loading its own keeps the es one', async () => {
            putStored('SELECTED_DAY_WORD:es', 'hola', 86400000);
            setLevelRows('en', 'beginner', 2);
            global.fetch = jest.fn((url: string) =>
                Promise.resolve(url === '/words/en/beginner_1.json' ? chunkResponse('en', ['house', 'table']) : { ok: false }),
            ) as unknown as typeof fetch;

            const enWord = await loadDailyWordForLocale('en');
            const esWord = await loadDailyWordForLocale('es');

            expect(['house', 'table']).toContain(enWord);
            expect(esWord).toBe('hola');
        });
    });
});

describe('implicit level load', () => {
    beforeEach(async () => {
        await dbService.deleteDatabase();
        localStorage.clear();
        resetLevelRows();
        jest.spyOn(Logger, 'log').mockImplementation(() => {});
        jest.spyOn(Logger, 'info').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
        localStorage.clear();
    });

    test('the daily word loading beginner keeps the queues of the level being played', async () => {
        putStored('WORDS_FINDER:es:intermediate', ['ventana', 'camino']);
        global.fetch = jest.fn().mockResolvedValue(chunkResponse('es', ['casa', 'mesa']));

        const word = await loadDailyWordForLocale('es');

        expect(['casa', 'mesa']).toContain(word);
        expect(readStored('WORDS_FINDER:es:intermediate')).toEqual(['ventana', 'camino']);
    });
});
