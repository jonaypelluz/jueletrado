import { act, renderHook, waitFor } from '@testing-library/react';
import { getSessionWords } from '@services/WordsService';
import StorageService from '@store/StorageService';
import { useWordsContext } from '@store/WordsContext';
import useWordsRain from '@games/wordsRain/useWordsRain';
import WordGameProcessor from '@utils/WordGameProcessor';

const mockGetSessionWords = getSessionWords as jest.Mock;

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getFullWordSet: jest.fn().mockResolvedValue(new Set<string>()),
    getSessionWords: jest.fn().mockResolvedValue([]),
}));
// Each word gets one misspelling: `<word>x`.
jest.mock('@utils/WordGameProcessor', () =>
    jest.fn().mockImplementation(() => ({
        processWord: (word: string) => [word, word + 'x'],
        processWordWithAccent: (word: string) => [word, word + 'x'],
    })),
);

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockWordGameProcessor = WordGameProcessor as unknown as jest.Mock;

const makeContext = (overrides: Partial<ReturnType<typeof useWordsContext>> = {}) => ({
    locale: 'es',
    gameLevel: null as string | null,
    error: null,
    setError: jest.fn(),
    setLoading: jest.fn(),
    setLoadingProgress: jest.fn(),
    ...overrides,
});

type Hook = { current: ReturnType<typeof useWordsRain> };

const FIRST_BATCH = ['gato', 'perro', 'pato', 'rato', 'peto', 'mesa', 'silla', 'casa', 'lobo', 'luna'];
const SECOND_BATCH = ['mar', 'sol', 'rio', 'pez', 'col', 'sal', 'flor', 'nube', 'roca', 'hoja'];

type Query = { level: string };
/** Serves the batches in order (the last one repeats) through getSessionWords. */
const serveBatches = (...batches: string[][]) => {
    let call = 0;
    mockGetSessionWords.mockImplementation(() => Promise.resolve(batches[Math.min(call++, batches.length - 1)]));
};
/** Serves the batch of the queried level through getSessionWords. */
const serveByLevel = (batchOf: (level: string) => string[]) => {
    mockGetSessionWords.mockImplementation((_key, _size, query: Query) => Promise.resolve(batchOf(query.level)));
};

const SEQUENCE_A = [0.83, 0.12, 0.57, 0.31, 0.94, 0.05, 0.68, 0.44, 0.21, 0.76, 0.39, 0.6];
const SEQUENCE_B = [0.27, 0.71, 0.09, 0.88, 0.46, 0.63, 0.15, 0.97, 0.35, 0.52, 0.02, 0.79];

/** A cycling Math.random sequence for the shuffle at fetch time. */
const mockRandomSequence = (values = SEQUENCE_A) => {
    let i = 0;
    return jest.spyOn(Math, 'random').mockImplementation(() => values[i++ % values.length]);
};

/**
 * Starts a game with a 600px wide area and lets it run, then returns the falling words in spawn order.
 * Math.random stays below 1/3 while playing: one word per spawn, so the free-segment loop always ends.
 */
const playAndCollect = (result: Hook, ms = 120_000) => {
    jest.spyOn(Math, 'random').mockReturnValue(0.1);
    (result.current.wrapperRef as { current: unknown }).current = { offsetWidth: 600 };
    act(() => { result.current.handleGameStartClick(); });
    act(() => { jest.advanceTimersByTime(ms); });
    return [...result.current.fallingWords].sort((a, b) => a.key - b.key).map(({ word }) => word);
};

/**
 * Misses words until the hearts run out, then waits for the freeze to end the game; the next batch is
 * shuffled with `nextSequence`.
 */
const loseGame = (result: Hook, nextSequence = SEQUENCE_A) => {
    act(() => {
        for (let i = 0; i < result.current.totalHearts; i++) {
            result.current.animationHasEnded(10_000 + i, { word: 'w', correct: 'ok', correctWord: 'w' });
        }
    });
    mockRandomSequence(nextSequence);
    act(() => { jest.advanceTimersByTime(1_000); });
    expect(result.current.gameStarted).toBe(false);
};

const spawnOrder = (falling: { word: string }[]) => falling.map(({ word }) => word);
const correctWords = (falling: { word: string; correct: string }[]) => falling.filter(({ correct }) => correct === 'ok').map(({ word }) => word);

describe('useWordsRain', () => {
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
        jest.clearAllMocks();
        localStorage.clear();
    });

    test('does not set words when gameLevel is null', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: null }));

        const { result } = renderHook(() => useWordsRain());

        await waitFor(() => {
            expect(result.current.showButton).toBe(false);
        });
        expect(mockGetSessionWords).not.toHaveBeenCalled();
    });

    test('draws a game batch from the WORDS_RAIN queue with the level query', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'en', gameLevel: 'beginner' }));
        serveBatches(['cat', 'dog', 'bird', 'fish', 'frog']);

        const { result } = renderHook(() => useWordsRain());

        await waitFor(() => expect(result.current.showButton).toBe(true));
        expect(mockGetSessionWords).toHaveBeenCalledWith(
            StorageService.WORDS_RAIN,
            50,
            { locale: 'en', level: 'beginner', count: 150, minLen: 4 },
            expect.any(Function),
            50,
        );
    });

    test('sets an error when the queue and the DB have no words', async () => {
        const setError = jest.fn();
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'advanced', setError }));
        serveBatches([]);

        renderHook(() => useWordsRain());

        await waitFor(() => {
            expect(setError).toHaveBeenCalledWith(new Error('No words found for words rain'));
        });
    });

    test('toggles global loading state while words are being fetched', async () => {
        const setLoading = jest.fn();
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'advanced', setLoading }));
        serveBatches(['gato', 'perro']);

        const { result } = renderHook(() => useWordsRain());

        await waitFor(() => {
            expect(result.current.showButton).toBe(true);
        });
        expect(setLoading).toHaveBeenCalledWith(true);
        expect(setLoading).toHaveBeenLastCalledWith(false);
    });

    test('returns gameLevel from context', () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'advanced' }));

        const { result } = renderHook(() => useWordsRain());

        expect(result.current.gameLevel).toBe('advanced');
    });

    test('the falling order is shuffled: a correct word is not always followed by its own misspelling', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        serveBatches(FIRST_BATCH);
        mockRandomSequence();

        const { result } = renderHook(() => useWordsRain());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        const falling = playAndCollect(result);

        expect(falling.length).toBeGreaterThan(2);
        const followedByOwnMisspelling = falling
            .slice(0, -1)
            .filter(({ correct }) => correct === 'ok')
            .map((item) => falling[falling.indexOf(item) + 1].word === item.word + 'x');
        expect(followedByOwnMisspelling.length).toBeGreaterThan(0);
        expect(followedByOwnMisspelling).toContain(false);
    });

    test('two games of the same batch shuffled with different random values fall in a different order', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        serveBatches(FIRST_BATCH);
        mockRandomSequence(SEQUENCE_A);

        const { result } = renderHook(() => useWordsRain());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        const firstGame = spawnOrder(playAndCollect(result));
        loseGame(result, SEQUENCE_B);
        jest.useRealTimers();

        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        const secondGame = spawnOrder(playAndCollect(result));

        expect(firstGame.length).toBeGreaterThan(2);
        expect(secondGame).not.toEqual(firstGame);
    });

    test('the second game drops a new batch: no correct word of the first game', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        serveBatches(FIRST_BATCH, SECOND_BATCH);
        mockRandomSequence();

        const { result } = renderHook(() => useWordsRain());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        const firstGame = correctWords(playAndCollect(result));
        loseGame(result);
        jest.useRealTimers();

        await waitFor(() => expect(mockGetSessionWords).toHaveBeenCalledTimes(2));
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        const secondGame = correctWords(playAndCollect(result));

        expect(firstGame.length).toBeGreaterThan(0);
        expect(secondGame.length).toBeGreaterThan(0);
        secondGame.forEach((word) => expect(firstGame).not.toContain(word));
    });

    test('a word without a misspelling never falls: every correct word that falls has a misspelling', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockWordGameProcessor.mockImplementationOnce(() => ({
            processWord: (word: string) => (word.startsWith('solo') ? [word] : [word, word + 'x']),
            processWordWithAccent: (word: string) => [word],
        }));
        serveBatches(['gato', 'solo1', 'perro', 'solo2', 'mesa', 'solo3']);

        const { result } = renderHook(() => useWordsRain());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        const falling = playAndCollect(result);

        expect(falling.length).toBeGreaterThan(0);
        expect(falling.filter(({ correctWord }) => correctWord.startsWith('solo'))).toEqual([]);
        const misspelled = new Set(falling.filter(({ correct }) => correct === 'ko').map(({ correctWord }) => correctWord));
        falling
            .filter(({ correct }) => correct === 'ok')
            .forEach(({ word }) => expect(misspelled).toContain(word));
    });

    test('a level change during a game ends it and the next game drops only the new level words', async () => {
        const setLoading = jest.fn();
        const context = makeContext({ gameLevel: 'beginner', setLoading });
        mockUseWordsContext.mockImplementation(() => context);
        serveByLevel((level) => (level === 'intermediate' ? SECOND_BATCH : FIRST_BATCH));

        const { result, rerender } = renderHook(() => useWordsRain());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        act(() => { result.current.handleGameStartClick(); });

        context.gameLevel = 'intermediate';
        rerender();

        await waitFor(() => expect(result.current.gameStarted).toBe(false));
        expect(mockGetSessionWords.mock.lastCall?.[2]).toEqual(expect.objectContaining({ level: 'intermediate' }));
        await waitFor(() => expect(result.current.showButton).toBe(true));
        // Only the first load drove the global flag: the level loader owns it during a level change.
        expect(setLoading.mock.calls).toEqual([[true], [false]]);
        jest.useFakeTimers();
        const falling = correctWords(playAndCollect(result));

        expect(falling.length).toBeGreaterThan(0);
        falling.forEach((word) => expect(SECOND_BATCH).toContain(word));
    });

    test('a game over keeps the seconds survived and flags the game as ended until the next start', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        serveBatches(FIRST_BATCH);
        // Read loosely: a missing field fails the assertions, not the compile step.
        type EndState = { gameEnded?: boolean; survivedSeconds?: number };
        const { result } = renderHook(() => useWordsRain());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        playAndCollect(result, 30_000);

        loseGame(result);

        expect(result.current.timer).toBe(0);
        expect((result.current as EndState).gameEnded).toBe(true);
        expect((result.current as EndState).survivedSeconds).toBe(30);
        act(() => { result.current.handleGameStartClick(); });
        expect((result.current as EndState).gameEnded).toBe(false);
    });
});

describe('useWordsRain speed', () => {
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
        jest.clearAllMocks();
        localStorage.clear();
    });

    test.each([
        ['beginner', 1],
        ['intermediate', 6],
        ['advanced', 11],
    ])('a %s game starts at speed %i without a level-up flash and gains 1 after 10 s', async (gameLevel, startSpeed) => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel }));
        serveBatches(FIRST_BATCH);
        const { result } = renderHook(() => useWordsRain());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();

        playAndCollect(result, 1_000);

        expect(result.current.speed).toBe(startSpeed);
        expect(result.current.isLevelUp).toBe(false);
        act(() => { jest.advanceTimersByTime(9_000); });
        expect(result.current.speed).toBe(startSpeed + 1);
    });
});
