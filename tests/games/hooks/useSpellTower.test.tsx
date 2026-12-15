import { act, renderHook, waitFor } from '@testing-library/react';
import { getSessionWords } from '@services/WordsService';
import StorageService from '@store/StorageService';
import { useWordsContext } from '@store/WordsContext';
import useSpellTower from '@games/spellTower/useSpellTower';
import WordGameProcessor from '@utils/WordGameProcessor';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getSessionWords: jest.fn(),
    getFullWordSet: jest.fn().mockResolvedValue(new Set<string>()),
}));
jest.mock('@utils/WordGameProcessor', () => {
    return jest.fn().mockImplementation(() => ({
        processWord: (word: string) => [word, word + 'x'],
        processWordWithAccent: (word: string) => [word, word + 'á'],
    }));
});

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockGetSessionWords = getSessionWords as jest.Mock;
const mockWordGameProcessor = WordGameProcessor as unknown as jest.Mock;

/** Serves the batches in order through getSessionWords, then empty batches. */
const serveDraws = (...batches: string[][]) => {
    let draw = 0;
    mockGetSessionWords.mockImplementation(() => Promise.resolve(batches[draw++] ?? []));
};

const makeContext = (overrides: Partial<ReturnType<typeof useWordsContext>> = {}) => ({
    locale: 'es',
    gameLevel: null as string | null,
    error: null,
    setError: jest.fn(),
    setLoadingProgress: jest.fn(),
    ...overrides,
});

describe('useSpellTower', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test('does not call getSessionWords when gameLevel is null', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: null }));

        renderHook(() => useSpellTower());

        await waitFor(() => {
            expect(mockGetSessionWords).not.toHaveBeenCalled();
        });
    });

    test('calls getSessionWords and sets showButton when gameLevel is set', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));

        const fakeWords = Array.from({ length: 15 }, (_, i) => `word${i}`);
        mockGetSessionWords.mockResolvedValue(fakeWords);
        jest.spyOn(StorageService, 'getItem').mockReturnValue(null);

        const { result } = renderHook(() => useSpellTower());

        await waitFor(() => {
            expect(mockGetSessionWords).toHaveBeenCalledWith(
                StorageService.WORDS_TOWER,
                15,
                { locale: 'es', level: 'beginner', count: 120, minLen: 4 },
                expect.any(Function),
                30,
            );
            expect(result.current.showButton).toBe(true);
        });
    });

    test('returns gameLevel from context', () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'intermediate' }));
        mockGetSessionWords.mockResolvedValue([]);

        const { result } = renderHook(() => useSpellTower());

        expect(result.current.gameLevel).toBe('intermediate');
    });

    test('handleGameStartClick starts game and resets state', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(['word0', 'word1']);

        const { result } = renderHook(() => useSpellTower());

        await waitFor(() => expect(result.current.showButton).toBe(true));

        act(() => { result.current.handleGameStartClick(); });

        expect(result.current.gameStarted).toBe(true);
        expect(result.current.correctAnswers).toBe(0);
        expect(result.current.incorrectAnswers).toHaveLength(0);
        expect(result.current.currentWordIndex).toBe(0);
    });

    test('correct answer increments correctAnswers', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(['gato', 'perro']);

        const { result } = renderHook(() => useSpellTower());

        await waitFor(() => expect(result.current.showButton).toBe(true));

        act(() => { result.current.handleGameStartClick(); });

        await waitFor(() => expect(result.current.randomizedVariations.length).toBeGreaterThan(0));

        const correctWord = result.current.words?.[0]?.[0];
        const correctIndex = result.current.randomizedVariations.indexOf(correctWord ?? '');

        act(() => { result.current.handleWordClick(correctIndex); });

        await waitFor(() => expect(result.current.correctAnswers).toBe(1));
    });

    test('calls getSessionWords with en locale when locale is en', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'en', gameLevel: 'beginner' }));
        const fakeWords = Array.from({ length: 15 }, (_, i) => `word${i}`);
        mockGetSessionWords.mockResolvedValue(fakeWords);
        jest.spyOn(StorageService, 'getItem').mockReturnValue(null);

        renderHook(() => useSpellTower());

        await waitFor(() => {
            expect(mockGetSessionWords).toHaveBeenCalledWith(
                StorageService.WORDS_TOWER,
                15,
                { locale: 'en', level: 'beginner', count: 120, minLen: 4 },
                expect.any(Function),
                30,
            );
        });
    });

    test('wrong answer decrements correctAnswers and records error', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(['gato', 'perro']);

        const { result } = renderHook(() => useSpellTower());

        await waitFor(() => expect(result.current.showButton).toBe(true));

        act(() => { result.current.handleGameStartClick(); });

        await waitFor(() => expect(result.current.randomizedVariations.length).toBeGreaterThan(0));

        const correctWord = result.current.words?.[0]?.[0];
        const wrongIndex = result.current.randomizedVariations.findIndex(v => v !== correctWord);

        act(() => { result.current.handleWordClick(wrongIndex); });

        await waitFor(() => {
            expect(result.current.correctAnswers).toBe(0);
            expect(result.current.incorrectAnswers.length).toBe(1);
        });
    });

    test('stops drawing when a draw brings no new word and never repeats a word', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(['gato', 'perro']);

        const { result } = renderHook(() => useSpellTower());
        await waitFor(() => expect(result.current.showButton).toBe(true));

        expect((result.current.words ?? []).map(([correct]) => correct)).toEqual(['gato', 'perro']);
        expect(mockGetSessionWords).toHaveBeenCalledTimes(2);
    });

    test('draws until it has 15 words with a misspelling and drops the words without one (en)', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'en', gameLevel: 'beginner' }));
        // As in English: no accent variant, so a word without a spelling variant has a single option.
        mockWordGameProcessor.mockImplementationOnce(() => ({
            processWord: (word: string) => (word.startsWith('solo') ? [word] : [word, word + 'x']),
            processWordWithAccent: (word: string) => [word],
        }));
        const batch = (from: number) => [
            ...Array.from({ length: 7 }, (_, i) => `ok${from + i}`),
            ...Array.from({ length: 8 }, (_, i) => `solo${from + i}`),
        ];
        serveDraws(batch(0), batch(7), batch(14));

        const { result } = renderHook(() => useSpellTower());
        await waitFor(() => expect(result.current.showButton).toBe(true));

        const words = result.current.words ?? [];
        expect(words).toHaveLength(15);
        words.forEach((options) => {
            expect(options.length).toBeGreaterThanOrEqual(2);
            expect(options[0]).toMatch(/^ok/);
        });
    });

    test('a draw of new words that all lack a misspelling does not stop the drawing', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'en', gameLevel: 'beginner' }));
        mockWordGameProcessor.mockImplementationOnce(() => ({
            processWord: (word: string) => (word.startsWith('solo') ? [word] : [word, word + 'x']),
            processWordWithAccent: (word: string) => [word],
        }));
        serveDraws(['ok0', 'solo0'], ['solo1', 'solo2'], ['ok1', 'ok2']);

        const { result } = renderHook(() => useSpellTower());
        await waitFor(() => expect(result.current.showButton).toBe(true));

        expect((result.current.words ?? []).map(([correct]) => correct)).toEqual(['ok0', 'ok1', 'ok2']);
    });
});

describe('useSpellTower across games', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    const shownWords = (words: string[][] | null) => (words ?? []).map(([correct]) => correct);

    /** Answers every word of the running game, so it ends. */
    const playThrough = async (result: { current: ReturnType<typeof useSpellTower> }) => {
        act(() => { result.current.handleGameStartClick(); });
        const total = result.current.words?.length ?? 0;
        for (let i = 0; i < total; i++) {
            await waitFor(() => expect(result.current.currentWordIndex).toBe(i));
            await waitFor(() => expect(result.current.randomizedVariations.length).toBeGreaterThan(0));
            act(() => { result.current.handleWordClick(0); });
        }
        await waitFor(() => expect(result.current.gameStarted).toBe(false));
    };

    test('the second game plays a new batch of words, none from the first game', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        // Each game's draws end with an empty batch.
        serveDraws(['gato', 'perro'], [], ['mesa', 'silla']);

        const { result } = renderHook(() => useSpellTower());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        await playThrough(result);

        await waitFor(() => expect(mockGetSessionWords).toHaveBeenCalledTimes(4));
        await waitFor(() => expect(result.current.showButton).toBe(true));
        act(() => { result.current.handleGameStartClick(); });

        expect(shownWords(result.current.words)).toEqual(['mesa', 'silla']);
    });

    test('a level change during a game ends it and the next game holds only the new level words', async () => {
        const context = makeContext({ gameLevel: 'beginner' });
        mockUseWordsContext.mockImplementation(() => context);
        mockGetSessionWords.mockImplementation((_key, _size, query: { level: string }) =>
            Promise.resolve(query.level === 'intermediate' ? ['ventana', 'camino'] : ['gato', 'perro']),
        );

        const { result, rerender } = renderHook(() => useSpellTower());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        act(() => { result.current.handleGameStartClick(); });

        context.gameLevel = 'intermediate';
        rerender();

        await waitFor(() => expect(result.current.gameStarted).toBe(false));
        expect(mockGetSessionWords).toHaveBeenLastCalledWith(
            StorageService.WORDS_TOWER,
            15,
            { locale: 'es', level: 'intermediate', count: 120, minLen: 4 },
            expect.any(Function),
            30,
        );
        await waitFor(() => expect(result.current.showButton).toBe(true));
        act(() => { result.current.handleGameStartClick(); });
        expect(shownWords(result.current.words)).toEqual(['ventana', 'camino']);
    });

    test('a batch of the old level that resolves after a level change is discarded', async () => {
        const context = makeContext({ gameLevel: 'beginner' });
        mockUseWordsContext.mockImplementation(() => context);
        let resolveOld: (words: string[]) => void = () => {};
        mockGetSessionWords.mockImplementation((_key, _size, query: { level: string }) =>
            query.level === 'beginner'
                ? new Promise<string[]>((resolve) => { resolveOld = resolve; })
                : Promise.resolve(['ventana', 'camino']),
        );

        const { result, rerender } = renderHook(() => useSpellTower());
        await waitFor(() => expect(mockGetSessionWords).toHaveBeenCalledTimes(1));

        context.gameLevel = 'intermediate';
        rerender();
        await waitFor(() => expect(result.current.showButton).toBe(true));
        await act(async () => { resolveOld(['gato', 'perro']); });

        act(() => { result.current.handleGameStartClick(); });
        expect(shownWords(result.current.words)).toEqual(['ventana', 'camino']);
    });
});

describe('useSpellTower timer', () => {
    afterEach(() => {
        jest.useRealTimers();
        jest.clearAllMocks();
    });

    /** Loads a batch for the level, then starts a game on fake timers. */
    const startGame = async (gameLevel: string) => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel }));
        mockGetSessionWords.mockResolvedValue(['gato', 'perro']);
        const { result } = renderHook(() => useSpellTower());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        act(() => { result.current.handleGameStartClick(); });
        return result;
    };

    test.each([
        ['beginner', 45],
        ['intermediate', 30],
        ['advanced', 22],
    ])('a %s game starts the countdown at %i s', async (gameLevel, seconds) => {
        const result = await startGame(gameLevel);

        expect(result.current.countdown).toBe(seconds);
    });

    test('the feedback pause after an answer neither consumes time nor gives it back', async () => {
        const result = await startGame('intermediate');
        act(() => { jest.advanceTimersByTime(500); });

        act(() => { result.current.handleWordClick(0); });
        act(() => { jest.advanceTimersByTime(600); });

        expect(result.current.pendingResult).toBeNull();
        expect(result.current.countdown).toBe(30);
        act(() => { jest.advanceTimersByTime(500); }); // the rest of the second the answer interrupted
        expect(result.current.countdown).toBe(29);
    });
});
