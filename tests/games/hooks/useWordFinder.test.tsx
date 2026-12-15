import { ChangeEvent } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { WORD_LENGTH_BY_LEVEL } from '@games/wordFinder/config';
import { getSessionWords } from '@services/WordsService';
import StorageService from '@store/StorageService';
import { useWordsContext } from '@store/WordsContext';
import useWordFinder from '@games/wordFinder/useWordFinder';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService');

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockGetSessionWords = getSessionWords as jest.Mock;

const makeContext = (overrides: Partial<ReturnType<typeof useWordsContext>> = {}) => ({
    locale: 'es',
    gameLevel: null as string | null,
    error: null,
    setError: jest.fn(),
    ...overrides,
});

type Hook = { current: ReturnType<typeof useWordFinder> };

/** Types one attempt, one letter per input, as the letter inputs do. */
const typeAttempt = (result: Hook, attempt: string) => {
    Array.from(attempt).forEach((letter, index) => {
        act(() => {
            result.current.handleInputChange({ target: { value: letter, blur: () => {} } } as unknown as ChangeEvent<HTMLInputElement>, index);
        });
    });
};

describe('useWordFinder', () => {
    afterEach(() => {
        jest.restoreAllMocks();
        jest.clearAllMocks();
    });

    test('does not call getSessionWords when gameLevel is null', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: null }));

        renderHook(() => useWordFinder());

        await waitFor(() => {
            expect(mockGetSessionWords).not.toHaveBeenCalled();
        });
    });

    test('calls getSessionWords and sets showButton when gameLevel is set', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));

        const fakeWords = Array.from({ length: 10 }, (_, i) => `word${i}`);
        mockGetSessionWords.mockResolvedValue(fakeWords);
        jest.spyOn(StorageService, 'getItem').mockReturnValue(null);

        const { result } = renderHook(() => useWordFinder());

        await waitFor(() => {
            expect(mockGetSessionWords).toHaveBeenCalledWith(
                StorageService.WORDS_FINDER,
                10,
                { locale: 'es', level: 'beginner', count: 60, minLen: 3, maxLen: 4 },
                expect.any(Function),
                20,
            );
            expect(result.current.showButton).toBe(true);
        });
    });

    test('calls getSessionWords with en locale when locale is en', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'en', gameLevel: 'beginner' }));
        const fakeWords = Array.from({ length: 10 }, (_, i) => `word${i}`);
        mockGetSessionWords.mockResolvedValue(fakeWords);
        jest.spyOn(StorageService, 'getItem').mockReturnValue(null);

        renderHook(() => useWordFinder());

        await waitFor(() => {
            expect(mockGetSessionWords).toHaveBeenCalledWith(
                StorageService.WORDS_FINDER,
                10,
                { locale: 'en', level: 'beginner', count: 60, minLen: 3, maxLen: 4 },
                expect.any(Function),
                20,
            );
        });
    });

    test('returns gameLevel from context', () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue([]);

        const { result } = renderHook(() => useWordFinder());

        expect(result.current.gameLevel).toBe('beginner');
    });
});

describe('useWordFinder across games', () => {
    afterEach(() => {
        jest.useRealTimers();
        jest.clearAllMocks();
    });


    /** Waits until the batch of the `fetches`-th words fetch is in and Play shows. */
    const waitForPlay = async (result: Hook, fetches = 1) => {
        await waitFor(() => expect(mockGetSessionWords).toHaveBeenCalledTimes(fetches));
        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
            expect(result.current.showButton).toBe(true);
        });
    };
    const start = (result: Hook) => act(() => { result.current.handleGameStartClick(); });

    test('the second game plays a new batch of words, none from the first game', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords
            .mockResolvedValueOnce(['sol', 'sal'])
            .mockResolvedValue(['mar', 'mor']);

        const { result } = renderHook(() => useWordFinder());
        await waitForPlay(result);
        jest.useFakeTimers();
        start(result);
        expect(result.current.word).toBe('sol');
        act(() => { jest.advanceTimersByTime(result.current.countdown * 1000); });
        jest.useRealTimers();

        await waitForPlay(result, 2);
        start(result);

        expect(result.current.word).toBe('mar');
    });

    test('a level change during a game ends it and the next game holds only the new level words', async () => {
        const context = makeContext({ gameLevel: 'beginner' });
        mockUseWordsContext.mockImplementation(() => context);
        mockGetSessionWords.mockImplementation((_key, _size, query: { level: string }) =>
            Promise.resolve(query.level === 'intermediate' ? ['camino', 'ventana'] : ['sol', 'sal']),
        );

        const { result, rerender } = renderHook(() => useWordFinder());
        await waitForPlay(result);
        start(result);

        context.gameLevel = 'intermediate';
        rerender();

        await waitFor(() => expect(result.current.countdown).toBe(0));
        expect(mockGetSessionWords).toHaveBeenLastCalledWith(
            StorageService.WORDS_FINDER,
            10,
            { locale: 'es', level: 'intermediate', count: 60, ...WORD_LENGTH_BY_LEVEL.intermediate },
            expect.any(Function),
            20,
        );
        await waitForPlay(result, 2);
        start(result);
        expect(result.current.word).toBe('camino');
    });

    test.each([
        { end: 'solving', attempts: ['sol'], found: true },
        { end: 'failing', attempts: ['xxx', 'xxx', 'xxx'], found: false },
    ])('$end the last word ends the game: countdown stays 0 and Play shows', async ({ attempts, found }) => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetSessionWords.mockResolvedValue(['sol']);

        const { result } = renderHook(() => useWordFinder());
        await waitForPlay(result);
        jest.useFakeTimers();
        start(result);
        await waitFor(() => expect(result.current.letters).toEqual(['s', 'o', 'l']));
        attempts.forEach((attempt) => typeAttempt(result, attempt));
        await waitFor(() => expect(result.current.foundWords).toEqual([{ word: 'sol', found }]));

        act(() => { jest.advanceTimersByTime(5_000); });
        expect(result.current.countdown).toBe(0);
        expect(result.current.word).toBeUndefined();
        jest.useRealTimers();
        await waitFor(() => expect(result.current.showButton).toBe(true));
    });
});

describe('useWordFinder timer', () => {
    afterEach(() => {
        jest.useRealTimers();
        jest.clearAllMocks();
    });

    /** Loads a batch for the level, then starts a game on fake timers. */
    const startGame = async (gameLevel: string) => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel }));
        mockGetSessionWords.mockResolvedValue(['sol', 'sal']);
        const { result } = renderHook(() => useWordFinder());
        await waitFor(() => expect(result.current.showButton).toBe(true));
        jest.useFakeTimers();
        act(() => { result.current.handleGameStartClick(); });
        return result;
    };

    test.each([
        ['beginner', 270],
        ['intermediate', 180],
        ['advanced', 135],
    ])('a %s game starts the countdown at %i s', async (gameLevel, seconds) => {
        const result = await startGame(gameLevel);

        expect(result.current.countdown).toBe(seconds);
    });

    test('moving to the next word costs no time', async () => {
        const result = await startGame('intermediate');
        await waitFor(() => expect(result.current.letters).toEqual(['s', 'o', 'l']));
        act(() => { jest.advanceTimersByTime(3_000); });

        typeAttempt(result, 'sol');
        await waitFor(() => expect(result.current.word).toBe('sal'));

        expect(result.current.countdown).toBe(177);
    });
});
