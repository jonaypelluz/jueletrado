import { act, renderHook, waitFor } from '@testing-library/react';
import { getDefinitions } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';
import useDefinitionMaster from '@games/definitionMaster/useDefinitionMaster';
import { formatDefinition } from '@utils/DefinitionPicker';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getDefinitions: jest.fn(),
}));

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockGetDefinitions = getDefinitions as jest.Mock;

const makeContext = (overrides: Partial<ReturnType<typeof useWordsContext>> = {}) => ({
    locale: 'es',
    gameLevel: null as string | null,
    error: null,
    setError: jest.fn(),
    ...overrides,
});

describe('useDefinitionMaster', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test('does not call getDefinitions on mount', async () => {
        mockUseWordsContext.mockReturnValue(makeContext());

        renderHook(() => useDefinitionMaster());

        await waitFor(() => {
            expect(mockGetDefinitions).not.toHaveBeenCalled();
        });
    });

    test('returns gameLevel from context', () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));

        const { result } = renderHook(() => useDefinitionMaster());

        expect(result.current.gameLevel).toBe('beginner');
    });

    test('isGameStarted is false initially', () => {
        mockUseWordsContext.mockReturnValue(makeContext());

        const { result } = renderHook(() => useDefinitionMaster());

        expect(result.current.isGameStarted).toBe(false);
    });

    test('handleGameStartClick sets isGameStarted to true', async () => {
        mockUseWordsContext.mockReturnValue(makeContext());

        const { result } = renderHook(() => useDefinitionMaster());

        act(() => {
            result.current.handleGameStartClick();
        });

        expect(result.current.isGameStarted).toBe(true);
    });

    test('handleLetterClick asks getDefinitions for the letter with the advanced sense minimum when no level is set', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'es' }));
        mockGetDefinitions.mockResolvedValue({});

        const { result } = renderHook(() => useDefinitionMaster());

        await act(async () => {
            await result.current.handleLetterClick('a');
        });

        expect(mockGetDefinitions).toHaveBeenCalledWith({ locale: 'es', firstLetter: 'a', minSenses: 3 });
    });

    test('handleLetterClick with en locale passes correct locale', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'en' }));
        mockGetDefinitions.mockResolvedValue({});

        const { result } = renderHook(() => useDefinitionMaster());

        await act(async () => {
            await result.current.handleLetterClick('b');
        });

        expect(mockGetDefinitions).toHaveBeenCalledWith({ locale: 'en', firstLetter: 'b', minSenses: 3 });
    });

    test('handleLetterClick with rich definitions builds chosenWords', async () => {
        // gameLevel=null falls through to advanced (minDefs=3); provide 3 defs to satisfy threshold
        mockUseWordsContext.mockReturnValue(makeContext());
        mockGetDefinitions.mockResolvedValue({
            gato: {
                definitions: [
                    { number: 1, definition: 'Animal felino doméstico' },
                    { number: 2, definition: 'Dispositivo para levantar vehículos' },
                    { number: 3, definition: 'Moneda antigua' },
                ],
            },
        });

        const { result } = renderHook(() => useDefinitionMaster());

        await act(async () => {
            await result.current.handleLetterClick('g');
        });

        // quizWords is built from chosenWords — non-empty means definitions loaded
        await waitFor(() => {
            expect(result.current.quizWords.length).toBeGreaterThan(0);
        });
    });

    test('handleResetLetterClick resets quiz state', async () => {
        mockUseWordsContext.mockReturnValue(makeContext());
        mockGetDefinitions.mockResolvedValue({
            gato: {
                definitions: [
                    { number: 1, definition: 'Def 1' },
                    { number: 2, definition: 'Def 2' },
                    { number: 3, definition: 'Def 3' },
                ],
            },
        });

        const { result } = renderHook(() => useDefinitionMaster());

        await act(async () => {
            await result.current.handleLetterClick('g');
        });

        await waitFor(() => {
            expect(result.current.quizWords.length).toBeGreaterThan(0);
        });

        act(() => {
            result.current.handleResetLetterClick();
        });

        expect(result.current.quizWords.length).toBe(0);
    });

    test('exposes 26 letters', () => {
        mockUseWordsContext.mockReturnValue(makeContext());

        const { result } = renderHook(() => useDefinitionMaster());

        expect(result.current.letters).toHaveLength(26);
        expect(result.current.letters).toContain('a');
        expect(result.current.letters).toContain('z');
    });

    test('isLetterDisabled returns true for missing ES letters', () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'es' }));

        const { result } = renderHook(() => useDefinitionMaster());

        expect(result.current.isLetterDisabled('x')).toBe(true);
        expect(result.current.isLetterDisabled('a')).toBe(false);
        expect(result.current.isLetterDisabled('j')).toBe(false);
        expect(result.current.isLetterDisabled('k')).toBe(false);
        expect(result.current.isLetterDisabled('l')).toBe(false);
        expect(result.current.isLetterDisabled('z')).toBe(false);
    });

    test('isLetterDisabled returns true for missing EN letters', () => {
        mockUseWordsContext.mockReturnValue(makeContext({ locale: 'en' }));

        const { result } = renderHook(() => useDefinitionMaster());

        expect(result.current.isLetterDisabled('j')).toBe(true);
        expect(result.current.isLetterDisabled('k')).toBe(true);
        expect(result.current.isLetterDisabled('l')).toBe(true);
        expect(result.current.isLetterDisabled('x')).toBe(true);
        expect(result.current.isLetterDisabled('z')).toBe(true);
        expect(result.current.isLetterDisabled('a')).toBe(false);
        expect(result.current.isLetterDisabled('w')).toBe(false);
    });

    test('loadError is false initially', () => {
        mockUseWordsContext.mockReturnValue(makeContext());

        const { result } = renderHook(() => useDefinitionMaster());

        expect(result.current.loadError).toBe(false);
    });

    test('loadError is true when getDefinitions returns null', async () => {
        mockUseWordsContext.mockReturnValue(makeContext());
        mockGetDefinitions.mockResolvedValue(null);

        const { result } = renderHook(() => useDefinitionMaster());

        await act(async () => {
            await result.current.handleLetterClick('a');
        });

        expect(result.current.loadError).toBe(true);
    });

    test('beginner gameLevel uses only def number 1', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        mockGetDefinitions.mockResolvedValue({
            gato: {
                definitions: [
                    { number: 1, definition: 'Animal felino doméstico' },
                    { number: 2, definition: 'Dispositivo para levantar vehículos' },
                ],
            },
        });

        const { result } = renderHook(() => useDefinitionMaster());

        await act(async () => {
            await result.current.handleLetterClick('g');
        });

        await waitFor(() => {
            expect(result.current.quizWords.length).toBeGreaterThan(0);
        });

        expect(mockGetDefinitions).toHaveBeenCalledWith({ locale: 'es', firstLetter: 'g', minSenses: 1, level: 'beginner' });
        const correctEntry = result.current.quizWords[0].find(q => q.isCorrect);
        expect(correctEntry?.definition).toBe('Animal felino doméstico');
    });

    test('skips senses that contain the headword and words with no other sense', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'advanced' }));
        mockGetDefinitions.mockResolvedValue({
            gato: {
                definitions: [
                    { number: 1, definition: 'Cría del gato' },
                    { number: 2, definition: 'Animal felino doméstico' },
                ],
            },
            gatear: { definitions: [{ number: 1, definition: 'Acción de gatear sin parar' }] },
        });

        const { result } = renderHook(() => useDefinitionMaster());

        await act(async () => {
            await result.current.handleLetterClick('g');
        });

        await waitFor(() => {
            expect(result.current.quizWords.length).toBe(1);
        });
        expect(result.current.quizWords[0]).toEqual([{ isCorrect: true, definition: 'Animal felino doméstico', word: 'gato' }]);
    });

    test.each([
        ['wiktionary', true],
        [undefined, false],
    ])('showWiktionaryCredit for a shown entry with source %p is %p', async (source, expected) => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'advanced' }));
        mockGetDefinitions.mockResolvedValue({ gato: { source, definitions: [{ number: 1, definition: 'Animal felino doméstico' }] } });

        const { result } = renderHook(() => useDefinitionMaster());

        await act(async () => {
            await result.current.handleLetterClick('g');
        });

        await waitFor(() => {
            expect(result.current.quizWords.length).toBe(1);
        });
        expect(result.current.showWiktionaryCredit).toBe(expected);
    });

    test('no question offers two options with the same visible text', async () => {
        // 0.99: no shuffle swaps, and every random sense pick lands on the last eligible sense («Kilogramo.» for quilo and kilate).
        const random = jest.spyOn(Math, 'random').mockReturnValue(0.99);
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'intermediate' }));
        mockGetDefinitions.mockResolvedValue({
            quilo: { definitions: [{ number: 1, definition: 'Prefijo que significa mil.' }, { number: 2, definition: 'Kilogramo.' }] },
            kilate: { definitions: [{ number: 1, definition: 'Unidad de pureza del oro.' }, { number: 2, definition: 'kilogramo' }] },
            koala: { definitions: [{ number: 1, definition: 'Marsupial arborícola.' }, { number: 2, definition: 'Peluche australiano.' }] },
            kiosco: { definitions: [{ number: 1, definition: 'Puesto de periódicos.' }, { number: 2, definition: 'Templete abierto.' }] },
            karate: { definitions: [{ number: 1, definition: 'Arte marcial japonés.' }, { number: 2, definition: 'Deporte de combate.' }] },
        });

        const { result } = renderHook(() => useDefinitionMaster());
        try {
            await act(async () => {
                await result.current.handleLetterClick('k');
            });
            await waitFor(() => {
                expect(result.current.quizWords).toHaveLength(5);
            });
        } finally {
            random.mockRestore();
        }

        result.current.quizWords.forEach((question) => {
            const keys = question.map((option) => formatDefinition(option.definition).toLowerCase());
            expect(new Set(keys).size).toBe(keys.length);
        });
    });

    test('beginner quiz asks the infinitive and never its inflected forms that share its sense', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        const opening = 'Descubrir lo que está cerrado u oculto.';
        mockGetDefinitions.mockResolvedValue({
            abrió: { definitions: [{ number: 1, definition: opening }] },
            abrir: { definitions: [{ number: 1, definition: opening }] },
            abrieron: { definitions: [{ number: 1, definition: opening }] },
            árbol: { definitions: [{ number: 1, definition: 'Planta perenne de tronco leñoso.' }] },
        });

        const { result } = renderHook(() => useDefinitionMaster());
        await act(async () => {
            await result.current.handleLetterClick('a');
        });
        await waitFor(() => {
            expect(result.current.quizWords.length).toBeGreaterThan(0);
        });

        const correctWords = result.current.quizWords.map((question) => question.find((o) => o.isCorrect)?.word);
        const allWords = result.current.quizWords.flat().map((option) => option.word);
        expect([...correctWords].sort()).toEqual(['abrir', 'árbol']);
        expect(allWords).not.toContain('abrió');
        expect(allWords).not.toContain('abrieron');
    });

    test('asks the other word of a shared-sense group when the representative has no clue left', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        const lawyer = 'Persona que ejerce como abogado.';
        mockGetDefinitions.mockResolvedValue({
            abogado: { definitions: [{ number: 1, definition: lawyer }] },
            abogada: { definitions: [{ number: 1, definition: lawyer }] },
        });

        const { result } = renderHook(() => useDefinitionMaster());
        await act(async () => {
            await result.current.handleLetterClick('a');
        });
        await waitFor(() => {
            expect(result.current.quizWords.length).toBe(1);
        });

        expect(result.current.quizWords[0].find((o) => o.isCorrect)?.word).toBe('abogada');
    });

    test('a 5-word beginner letter asks 5 questions, finishes only after the 5th, and scores every correct answer', async () => {
        mockUseWordsContext.mockReturnValue(makeContext({ gameLevel: 'beginner' }));
        const words = ['gato', 'gallo', 'globo', 'grano', 'gorra'];
        mockGetDefinitions.mockResolvedValue(Object.fromEntries(
            words.map((word, i) => [word, { definitions: [{ number: 1, definition: `Sentido número ${i + 1}.` }] }]),
        ));

        const { result } = renderHook(() => useDefinitionMaster());
        await act(async () => {
            await result.current.handleLetterClick('g');
        });
        await waitFor(() => {
            expect(result.current.quizWords).toHaveLength(5);
        });
        const asked = result.current.quizWords.map((question) => question.find((o) => o.isCorrect)!.word);
        expect([...asked].sort()).toEqual([...words].sort());

        for (let i = 0; i < 5; i++) {
            act(() => {
                result.current.handleQuizWordClick(result.current.quizWord, true);
            });
            act(() => {
                result.current.handleNextQuizWord();
            });
            expect(result.current.isQuizFinished).toBe(i === 4);
        }
        expect(result.current.quizScore).toBe(5);
        expect(result.current.quizResults).toHaveLength(5);
    });

    test('isLoadingLetter is false initially', () => {
        mockUseWordsContext.mockReturnValue(makeContext());

        const { result } = renderHook(() => useDefinitionMaster());

        expect(result.current.isLoadingLetter).toBe(false);
    });

    test('isLoadingLetter is true during handleLetterClick fetch', async () => {
        mockUseWordsContext.mockReturnValue(makeContext());
        let resolveLoad!: (v: unknown) => void;
        mockGetDefinitions.mockReturnValue(new Promise((res) => { resolveLoad = res; }));

        const { result } = renderHook(() => useDefinitionMaster());

        act(() => { result.current.handleLetterClick('a'); });
        expect(result.current.isLoadingLetter).toBe(true);

        await act(async () => { resolveLoad({}); });
        expect(result.current.isLoadingLetter).toBe(false);
    });
});
