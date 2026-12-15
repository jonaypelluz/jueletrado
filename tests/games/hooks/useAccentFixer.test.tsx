import { act, renderHook, waitFor } from '@testing-library/react';
import { getFullWordSet, getSessionWords } from '@services/WordsService';
import StorageService from '@store/StorageService';
import { useWordsContext } from '@store/WordsContext';
import useAccentFixer from '@games/accentFixer/useAccentFixer';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getSessionWords: jest.fn(),
    getFullWordSet: jest.fn().mockResolvedValue(new Set<string>()),
}));

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockGetSessionWords = getSessionWords as jest.Mock;
const mockGetFullWordSet = getFullWordSet as jest.Mock;

// 6 words carrying a single tilde + 6 words without any accent, all >=2 vowels,
// none of which become ambiguous against an empty fullWordSet.
const ACCENTED_WORDS = ['canción', 'árbol', 'cantó', 'rápido', 'médico', 'jamón'];
const UNACCENTED_WORDS = ['ventana', 'perro', 'gato', 'mesa', 'silla', 'lampara'];
const MIXED_POOL = [...ACCENTED_WORDS, ...UNACCENTED_WORDS];

const makeContext = (overrides: Partial<ReturnType<typeof useWordsContext>> = {}) => ({
    locale: 'es',
    gameLevel: null as string | null,
    isLoading: false,
    error: null,
    setError: jest.fn(),
    setLoadingProgress: jest.fn(),
    ...overrides,
});

describe('useAccentFixer', () => {
    let randomSpy: jest.SpyInstance;

    beforeEach(() => {
        // Math.random() - 0.5 === 0 keeps Array.sort's relative order stable,
        // so selectChallenges' insertion order (accented first, then unaccented) is preserved.
        randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.5);
        mockGetFullWordSet.mockResolvedValue(new Set<string>());
    });

    afterEach(() => {
        randomSpy.mockRestore();
        jest.clearAllMocks();
        jest.useRealTimers();
    });

    test('start builds 10 challenges with both accented and non-accented words', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(MIXED_POOL);

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        expect(mockGetSessionWords).toHaveBeenCalledWith(
            StorageService.WORDS_ACCENT,
            30,
            { locale: 'es', level: 'beginner', count: 80, minLen: 4, maxLen: 6 },
            expect.any(Function),
        );
        expect(result.current.challenges).toHaveLength(10);
        expect(result.current.challenges?.some((c) => c.accentIndex !== -1)).toBe(true);
        expect(result.current.challenges?.some((c) => c.accentIndex === -1)).toBe(true);
        expect(result.current.gameStarted).toBe(true);
    });

    test('does not show the play button while the level data is still loading', () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner', isLoading: true }));

        const { result, rerender } = renderHook(() => useAccentFixer());
        expect(result.current.showButton).toBe(false);
        expect(result.current.isLevelLoading).toBe(true);

        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner', isLoading: false }));
        rerender();

        expect(result.current.showButton).toBe(true);
        expect(result.current.isLevelLoading).toBe(false);
    });

    test('selects an 80/20 accented/unaccented split when enough of each are available', async () => {
        const LARGE_ACCENTED = ['canción', 'árbol', 'cantó', 'rápido', 'médico', 'jamón', 'camión', 'sábana'];
        const LARGE_UNACCENTED = ['ventana', 'perro', 'gato', 'mesa', 'silla', 'lampara', 'mochila', 'cocina'];

        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue([...LARGE_ACCENTED, ...LARGE_UNACCENTED]);

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        const challenges = result.current.challenges!;
        expect(challenges).toHaveLength(10);
        expect(challenges.filter((c) => c.accentIndex !== -1)).toHaveLength(8);
        expect(challenges.filter((c) => c.accentIndex === -1)).toHaveLength(2);
    });

    test('beginner draws again until most of the 10 challenges carry a tilde', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        // Like the real beginner pool: only 2-3 accented words per batch of 30.
        const batch = (n: number) => {
            const accented = Array.from({ length: n % 2 ? 2 : 3 }, (_, i) => `pálato${n}${i}`);
            const unaccented = Array.from({ length: 30 - accented.length }, (_, i) => `mesita${n}${i}`);
            return [...accented, ...unaccented];
        };
        const batches = [0, 1, 2, 3, 4].map(batch);
        let draw = 0;
        mockGetSessionWords.mockImplementation(() => Promise.resolve(batches[draw++] ?? []));

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        const challenges = result.current.challenges!;
        expect(challenges).toHaveLength(10);
        expect(challenges.filter((c) => c.accentIndex !== -1).length).toBeGreaterThanOrEqual(7);
    });

    test('a level change while Play is loading discards the old level words and brings Play back', async () => {
        const context = makeContext({ gameLevel: 'beginner' });
        mockUseWordsContext.mockImplementation(() => context);
        let resolveOld: (words: string[]) => void = () => {};
        mockGetSessionWords.mockImplementation(() => new Promise<string[]>((resolve) => { resolveOld = resolve; }));

        const { result, rerender } = renderHook(() => useAccentFixer());

        let oldLoad: Promise<void> = Promise.resolve();
        act(() => { oldLoad = result.current.handleGameStartClick(); });
        await waitFor(() => expect(mockGetSessionWords).toHaveBeenCalledTimes(1));

        context.gameLevel = 'intermediate';
        rerender();
        await act(async () => {
            resolveOld(MIXED_POOL);
            await oldLoad;
        });

        expect(result.current.gameStarted).toBe(false);
        expect(result.current.challenges).toBeNull();
        expect(result.current.showButton).toBe(true);
        expect(result.current.isLoading).toBe(false);
    });

    test('a level change while Play is loading never starts a game with the old level words', async () => {
        const context = makeContext({ gameLevel: 'beginner' });
        mockUseWordsContext.mockImplementation(() => context);
        const pending: Record<string, (words: string[]) => void> = {};
        // The first draw of each level waits to be resolved by hand; later draws are empty.
        mockGetSessionWords.mockImplementation((_key, _size, query: { level: string }) =>
            pending[query.level]
                ? Promise.resolve([])
                : new Promise<string[]>((resolve) => { pending[query.level] = resolve; }),
        );

        const { result, rerender } = renderHook(() => useAccentFixer());

        let oldLoad: Promise<void> = Promise.resolve();
        act(() => { oldLoad = result.current.handleGameStartClick(); });
        await waitFor(() => expect(pending.beginner).toBeDefined());

        context.gameLevel = 'intermediate';
        rerender();
        let newLoad: Promise<void> = Promise.resolve();
        act(() => { newLoad = result.current.handleGameStartClick(); });
        await waitFor(() => expect(pending.intermediate).toBeDefined());

        // The old level's batch arrives while the new load is running: it is discarded and leaves that load alone.
        await act(async () => {
            pending.beginner(MIXED_POOL);
            await oldLoad;
        });
        expect(result.current.gameStarted).toBe(false);
        expect(result.current.challenges).toBeNull();
        expect(result.current.isLoading).toBe(true);

        await act(async () => {
            pending.intermediate(UNACCENTED_WORDS);
            await newLoad;
        });
        expect(result.current.gameStarted).toBe(true);
        result.current.challenges!.forEach((c) => expect(UNACCENTED_WORDS).toContain(c.original));
    });

    test('correct vowel click increments score', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(MIXED_POOL);

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        const challenge = result.current.challenges?.[0];
        expect(challenge?.original).toBe('canción');

        act(() => {
            result.current.handleVowelClick(challenge!.accentIndex);
        });

        expect(result.current.correctAnswers).toBe(1);
        expect(result.current.pendingResult).toEqual({
            clickedIndex: challenge!.accentIndex,
            correctIndex: challenge!.accentIndex,
        });
    });

    test('wrong vowel click keeps score floored at 0 and records the failure', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(MIXED_POOL);

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        const challenge = result.current.challenges?.[0];
        const wrongIndex = challenge!.vowelIndices.find((i) => i !== challenge!.accentIndex)!;

        act(() => {
            result.current.handleVowelClick(wrongIndex);
        });

        expect(result.current.correctAnswers).toBe(0);
        // Math.random 0.5 keeps the order: the first challenge is «canción» and its first wrong vowel is index 1.
        expect(result.current.incorrectAnswers).toEqual([['cáncion', 'canción']]);
    });

    test('"no accent" click is correct when the word has no tilde', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(UNACCENTED_WORDS);

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        const challenge = result.current.challenges?.[0];
        expect(challenge?.accentIndex).toBe(-1);

        act(() => {
            result.current.handleNoAccentClick();
        });

        expect(result.current.correctAnswers).toBe(1);
        expect(result.current.pendingResult).toEqual({ clickedIndex: -2, correctIndex: -1 });
    });

    test('"no accent" click is incorrect when the word carries a tilde', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(MIXED_POOL);

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        const challenge = result.current.challenges?.[0];
        expect(challenge?.accentIndex).not.toBe(-1);

        act(() => {
            result.current.handleNoAccentClick();
        });

        expect(result.current.correctAnswers).toBe(0);
        expect(result.current.incorrectAnswers).toEqual([[challenge!.displayed, challenge!.original]]);
    });

    test('input is ignored before the game starts and while a result is pending', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(MIXED_POOL);

        const { result } = renderHook(() => useAccentFixer());

        act(() => {
            result.current.handleVowelClick(0);
        });
        expect(result.current.correctAnswers).toBe(0);

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        const challenge = result.current.challenges?.[0];

        act(() => {
            result.current.handleVowelClick(challenge!.accentIndex);
        });
        expect(result.current.correctAnswers).toBe(1);

        // pendingResult is now set — a second click before the 800ms timeout must be ignored.
        act(() => {
            result.current.handleVowelClick(challenge!.accentIndex);
        });
        expect(result.current.correctAnswers).toBe(1);
    });

    test('timer reaching 0 ends the game', async () => {
        jest.useFakeTimers();
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(MIXED_POOL);

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        expect(result.current.gameStarted).toBe(true);

        // Advance one second at a time so each tick's effect can schedule the next timeout.
        for (let i = 0; i < 90; i++) {
            act(() => {
                jest.advanceTimersByTime(1000);
            });
        }

        expect(result.current.gameStarted).toBe(false);
        expect(result.current.showButton).toBe(true);
    });
});

describe('useAccentFixer timer', () => {
    let randomSpy: jest.SpyInstance;

    beforeEach(() => {
        randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.5);
        mockGetFullWordSet.mockResolvedValue(new Set<string>());
    });

    afterEach(() => {
        randomSpy.mockRestore();
        jest.clearAllMocks();
        jest.useRealTimers();
    });

    const startGame = async (gameLevel: string) => {
        jest.useFakeTimers();
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel }));
        mockGetSessionWords.mockResolvedValue(MIXED_POOL);
        const { result } = renderHook(() => useAccentFixer());
        await act(async () => {
            await result.current.handleGameStartClick();
        });
        return result;
    };

    test.each([
        ['beginner', 90],
        ['intermediate', 60],
        ['advanced', 45],
    ])('a %s game starts the countdown at %i s', async (gameLevel, seconds) => {
        const result = await startGame(gameLevel);

        expect(result.current.countdown).toBe(seconds);
    });

    test('the feedback pause after an answer neither consumes time nor gives it back', async () => {
        const result = await startGame('intermediate');
        act(() => { jest.advanceTimersByTime(500); });

        act(() => { result.current.handleNoAccentClick(); });
        act(() => { jest.advanceTimersByTime(800); });

        expect(result.current.pendingResult).toBeNull();
        expect(result.current.countdown).toBe(60);
        act(() => { jest.advanceTimersByTime(500); }); // the rest of the second the answer interrupted
        expect(result.current.countdown).toBe(59);
    });
});

describe('useAccentFixer without a game level', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test('start reports an invalid level and draws no words (never a query without a level)', async () => {
        const context = makeContext({ gameLevel: null });
        mockUseWordsContext.mockReturnValue(context);
        mockGetSessionWords.mockResolvedValue(MIXED_POOL);

        const { result } = renderHook(() => useAccentFixer());

        await act(async () => {
            await result.current.handleGameStartClick();
        });

        expect(mockGetSessionWords).not.toHaveBeenCalled();
        expect(context.setError).toHaveBeenCalledWith(new Error('Invalid level specified'));
    });
});
