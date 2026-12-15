import { act, renderHook, waitFor } from '@testing-library/react';
import { getFullWordSet, getWordRecords } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';
import useWordBuilder from '@games/wordBuilder/useWordBuilder';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService');
const mockFilterWordsByLetters = jest.fn(async (_letters: string[], allWords: string[]) => allWords.slice(0, 3));
jest.mock('@hooks/useWordProcessor', () => ({
    useWordProcessor: () => ({
        processWords: (words: string[]) => words.map((w) => [w, w + 'x']),
        processLastWords: (words: string[][]) => words,
        processWordsWithAccents: (words: string[]) => words,
        filterWordsByLetters: (letters: string[], allWords: string[]) => mockFilterWordsByLetters(letters, allWords),
    }),
}));

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockGetFullWordSet = getFullWordSet as jest.Mock;
const mockGetWordRecords = getWordRecords as jest.Mock;

const makeContext = (overrides: Partial<ReturnType<typeof useWordsContext>> = {}) => ({
    locale: 'es',
    gameLevel: null as string | null,
    error: null,
    setError: jest.fn(),
    setLoadingProgress: jest.fn(),
    ...overrides,
});

describe('useWordBuilder', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test('does not call getFullWordSet when gameLevel is null', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: null }));

        renderHook(() => useWordBuilder());

        await waitFor(() => {
            expect(mockGetFullWordSet).not.toHaveBeenCalled();
        });
    });

    test('calls getFullWordSet and sets allWords when gameLevel is set', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));

        const fakeWordSet = new Set(['apple', 'banana', 'cherry', 'date']);
        mockGetFullWordSet.mockResolvedValue(fakeWordSet);

        const { result } = renderHook(() => useWordBuilder());

        await waitFor(() => {
            expect(mockGetFullWordSet).toHaveBeenCalledWith('es', expect.any(Function), expect.any(Function));
        });

        // allWords is internal state; verify no error in result
        expect(result.current.gameLevel).toBe('beginner');
    });

    test('calls getFullWordSet with en locale when locale is en', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'en', gameLevel: 'beginner' }));
        mockGetFullWordSet.mockResolvedValue(new Set(['cat', 'dog', 'bird']));

        renderHook(() => useWordBuilder());

        await waitFor(() => {
            expect(mockGetFullWordSet).toHaveBeenCalledWith('en', expect.any(Function), expect.any(Function));
        });
    });

    test('returns gameLevel from context', () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'intermediate' }));
        mockGetFullWordSet.mockResolvedValue(new Set([]));

        const { result } = renderHook(() => useWordBuilder());

        expect(result.current.gameLevel).toBe('intermediate');
    });
});

describe('useWordBuilder words to find by level', () => {
    // Band of each word (computeLevel of its frequency rank), as the IndexedDB records carry it.
    const WORD_LEVELS: Record<string, string> = {
        sol: 'beginner', sal: 'beginner', mar: 'beginner', pan: 'beginner', paz: 'beginner',
        pez: 'intermediate', col: 'intermediate',
        luz: 'advanced', ola: 'advanced',
    };

    beforeEach(() => {
        mockGetFullWordSet.mockResolvedValue(new Set(Object.keys(WORD_LEVELS)));
        mockGetWordRecords.mockImplementation(async (words: string[]) =>
            words.filter((word) => WORD_LEVELS[word]).map((word) => ({ word, level: WORD_LEVELS[word] })),
        );
    });

    afterEach(() => {
        mockFilterWordsByLetters.mockReset();
        jest.clearAllMocks();
    });

    /** Each draw of letters builds the next list of candidate words (the last one repeats). */
    const serveDraws = (...draws: string[][]) => {
        let draw = 0;
        mockFilterWordsByLetters.mockImplementation(async () => draws[Math.min(draw++, draws.length - 1)]);
    };

    const startGame = async (gameLevel: string) => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel }));
        const { result } = renderHook(() => useWordBuilder());
        await waitFor(() => expect(mockGetFullWordSet).toHaveBeenCalled());
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        await act(async () => {
            await result.current.handleGameStartClick();
        });
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        return result;
    };

    test('the words to find are the candidates served at the game level or below', async () => {
        serveDraws(['sol', 'sal', 'mar', 'pez', 'col', 'luz', 'ola']);

        const result = await startGame('intermediate');

        expect([...result.current.words].sort()).toEqual(['col', 'mar', 'pez', 'sal', 'sol']);
    });

    test('without word records (none stored yet), every candidate is to find', async () => {
        mockGetWordRecords.mockResolvedValue([]);
        serveDraws(['sol', 'luz', 'ola', 'pez', 'col']);

        const result = await startGame('beginner');

        expect([...result.current.words].sort()).toEqual(['col', 'luz', 'ola', 'pez', 'sol']);
    });

    test('draws the letters again when fewer than 5 words are to find', async () => {
        serveDraws(['sol', 'sal', 'luz', 'ola'], ['sol', 'sal', 'mar', 'pan', 'paz', 'pez']);

        const result = await startGame('beginner');

        expect([...result.current.words].sort()).toEqual(['mar', 'pan', 'paz', 'sal', 'sol']);
    });

    test('when no draw reaches 5 words to find, stops drawing and plays the draw with the most', async () => {
        let draw = 0;
        mockFilterWordsByLetters.mockImplementation(async () => (++draw === 2 ? ['sol', 'sal', 'mar'] : ['sol']));

        const result = await startGame('beginner');

        expect([...result.current.words].sort()).toEqual(['mar', 'sal', 'sol']);
    });

    test('a valid word above the level counts as found and leaves the words to find unchanged', async () => {
        serveDraws(['sol', 'sal', 'mar', 'pan', 'paz', 'pez', 'luz']);
        const result = await startGame('beginner');
        act(() => { Array.from('luz').forEach((letter) => result.current.handleLetterClick(letter)); });

        act(() => { result.current.handleCheckWordClick(); });

        expect(result.current.foundWords).toEqual(['luz']);
        expect([...result.current.words].sort()).toEqual(['mar', 'pan', 'paz', 'sal', 'sol']);
        expect(result.current.isInvalidWord).toBe(false);
    });

    test('a valid word not buildable from the round letters is invalid and not found', async () => {
        serveDraws(['sol', 'sal', 'mar', 'pan', 'paz']);
        const result = await startGame('beginner');
        act(() => { Array.from('ola').forEach((letter) => result.current.handleLetterClick(letter)); });

        act(() => { result.current.handleCheckWordClick(); });

        expect(result.current.isInvalidWord).toBe(true);
        expect(result.current.foundWords).toEqual([]);
    });
});
