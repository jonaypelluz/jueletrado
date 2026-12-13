import { GamesCards } from '@config/translations/Games';
import { createAllGamesConfig, createGamesConfig } from '@hooks/useGamesConfig';
import { GAME_COPIES } from '../fixtures/gameCopies';

const GAME_IDS = [
    'spellTower',
    'wordsRain',
    'wordBuilder',
    'wordFinder',
    'definitionMaster',
    'crossWordPuzzle',
    'letterMatcher',
    'spellingBee',
    'wordChain',
] as const;

const ES_ONLY_GAME_IDS = ['accentFixer', 'syllableSplitter'] as const;

const UNKNOWN_COPY = { ...GAME_COPIES.wordsRain, id: 'unknownGame' };

test('GAME_COPIES holds a copy for exactly the games in GamesCards', () => {
    expect(Object.keys(GAME_COPIES).sort()).toEqual(GamesCards.map((card) => card.id).sort());
});

describe('createGamesConfig', () => {
    test('returns null for unknown game id', () => {
        expect(createGamesConfig('es', UNKNOWN_COPY)).toBeNull();
        expect(createGamesConfig('en', UNKNOWN_COPY)).toBeNull();
    });

    test.each(GAME_IDS)('returns config for %s in es locale', (id) => {
        const config = createGamesConfig('es', GAME_COPIES[id]);
        expect(config).not.toBeNull();
        expect(config?.id).toBe(id);
    });

    test.each(GAME_IDS)('returns config for %s in en locale', (id) => {
        const config = createGamesConfig('en', GAME_COPIES[id]);
        expect(config).not.toBeNull();
        expect(config?.id).toBe(id);
    });

    test('es config has Spanish route (no /en/ prefix)', () => {
        GAME_IDS.forEach((id) => {
            const config = createGamesConfig('es', GAME_COPIES[id]);
            expect(config?.link).not.toMatch(/^\/en\//);
        });
    });

    test('en config has /en/ route prefix', () => {
        GAME_IDS.forEach((id) => {
            const config = createGamesConfig('en', GAME_COPIES[id]);
            expect(config?.link).toMatch(/^\/en\//);
        });
    });

    test('config includes all required fields', () => {
        const config = createGamesConfig('es', GAME_COPIES.wordsRain);
        expect(config).toMatchObject({
            id: expect.any(String),
            link: expect.any(String),
            imgSrc: expect.any(String),
            title: expect.any(String),
            description: expect.any(String),
            gameRules: expect.any(Object),
        });
    });

    test('title is locale-specific (es vs en differ)', () => {
        const esConfig = createGamesConfig('es', GAME_COPIES.wordsRain);
        const enConfig = createGamesConfig('en', GAME_COPIES.wordsRain);
        // Titles in different locales should differ
        expect(esConfig?.title).not.toBe(enConfig?.title);
    });

    test('gameRules has expected structure', () => {
        const config = createGamesConfig('es', GAME_COPIES.spellTower);
        expect(config?.gameRules).toHaveProperty('gameGoal');
        expect(config?.gameRules).toHaveProperty('howToPlay');
    });
});

describe('createAllGamesConfig', () => {
    test('returns array with all 9 universal games plus the 2 ES-only games for es', () => {
        const configs = createAllGamesConfig('es');
        expect(configs).toHaveLength(11);
    });

    test('returns array with only the 9 universal games for en', () => {
        const configs = createAllGamesConfig('en');
        expect(configs).toHaveLength(9);
    });

    test('all game IDs are present', () => {
        const configs = createAllGamesConfig('es');
        const ids = configs.map((c) => c.id);
        GAME_IDS.forEach((id) => expect(ids).toContain(id));
    });

    test('cards carry no description or gameRules', () => {
        ['es', 'en'].forEach((locale) => {
            createAllGamesConfig(locale).forEach((card) => {
                expect(card).not.toHaveProperty('description');
                expect(card).not.toHaveProperty('gameRules');
            });
        });
    });

    test('each game has a unique id', () => {
        const configs = createAllGamesConfig('es');
        const ids = configs.map((c) => c.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    test('each game has a non-empty link', () => {
        ['es', 'en'].forEach((locale) => {
            const configs = createAllGamesConfig(locale);
            configs.forEach((c) => {
                expect(c.link.length).toBeGreaterThan(0);
            });
        });
    });

    test.each(ES_ONLY_GAME_IDS)('ES-only game %s is excluded from en', (id) => {
        const ids = createAllGamesConfig('en').map((c) => c.id);
        expect(ids).not.toContain(id);
    });

    test.each(ES_ONLY_GAME_IDS)('ES-only game %s is included in es', (id) => {
        const ids = createAllGamesConfig('es').map((c) => c.id);
        expect(ids).toContain(id);
    });
});

describe.each(ES_ONLY_GAME_IDS)('%s (ES-only game)', (id) => {
    test('createGamesConfig returns null for en', () => {
        expect(createGamesConfig('en', GAME_COPIES[id])).toBeNull();
    });

    test('createGamesConfig returns config for es', () => {
        const config = createGamesConfig('es', GAME_COPIES[id]);
        expect(config).not.toBeNull();
        expect(config?.id).toBe(id);
    });
});

describe('syllableSplitter route', () => {
    test('es config links to the Spanish game page', () => {
        expect(createGamesConfig('es', GAME_COPIES.syllableSplitter)?.link).toBe('/juegos/separador-de-silabas');
    });
});

describe('spellingBee route', () => {
    test.each([
        ['es', '/juegos/abeja-deletreadora'],
        ['en', '/en/games/spelling-bee'],
    ])('%s config links to %s', (locale, link) => {
        expect(createGamesConfig(locale, GAME_COPIES.spellingBee)?.link).toBe(link);
    });
});

describe('wordChain route', () => {
    test.each([
        ['es', '/juegos/cadena-de-palabras'],
        ['en', '/en/games/word-chain'],
    ])('%s config links to %s', (locale, link) => {
        expect(createGamesConfig(locale, GAME_COPIES.wordChain)?.link).toBe(link);
    });
});
