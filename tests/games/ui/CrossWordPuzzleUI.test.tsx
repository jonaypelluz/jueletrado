import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { GeneralTranslations } from '@config/translations/General';
import { CrossWordPuzzleCopy } from '@config/games/crossWordPuzzle';
import { createGamesConfig } from '@hooks/useGamesConfig';
import { getDefinitions } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';
import { generateCrossword } from '@utils/CrosswordGenerator';
import useCrossWordPuzzle from '@games/crossWordPuzzle/useCrossWordPuzzle';
import UI from '@games/crossWordPuzzle/UI';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getDefinitions: jest.fn(),
}));
// A fixed layout keeps labels and completion deterministic: GATO across from (0,0), TREN down from (0,2), crossing on T.
jest.mock('@utils/CrosswordGenerator', () => ({
    ...jest.requireActual('@utils/CrosswordGenerator'),
    generateCrossword: jest.fn(),
}));

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockGetDefinitions = getDefinitions as jest.Mock;
const mockGenerateCrossword = generateCrossword as jest.Mock;
const gameConfig = createGamesConfig('es', CrossWordPuzzleCopy)!;

const LAYOUT = [
    { word: 'gato', position: { row: 0, col: 0 }, direction: 'horizontal' },
    { word: 'tren', position: { row: 0, col: 2 }, direction: 'vertical' },
];

const CrossWordPuzzleGame = () => {
    const gameLogic = useCrossWordPuzzle();
    return <UI gameConfig={gameConfig} {...gameLogic} />;
};

const startGame = async () => {
    render(
        <IntlProvider locale="es" messages={GeneralTranslations.es} onError={() => {}}>
            <CrossWordPuzzleGame />
        </IntlProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Jugar' }));
    await waitFor(() => {
        expect(screen.getAllByRole('textbox').length).toBeGreaterThan(0);
    });
};

const type = (label: string, letter: string) => {
    fireEvent.change(screen.getByRole('textbox', { name: label }), { target: { value: letter } });
};

describe('CrossWordPuzzle UI', () => {
    beforeEach(() => {
        mockUseWordsContext.mockReturnValue({
            locale: 'es',
            gameLevel: 'beginner',
        });
        const mockDef = (text: string) => ({ definitions: [{ number: 1, definition: text }] });
        mockGetDefinitions.mockResolvedValue({
            palabra: mockDef('Unidad de lenguaje.'),
            castillo: mockDef('Fortaleza medieval.'),
            perro: mockDef('Animal doméstico que ladra.'),
            gato: mockDef('Animal doméstico que maúlla.'),
            torre: mockDef('Construcción alta.'),
            luna: mockDef('Satélite de la Tierra.'),
            arbol: mockDef('Planta de tronco leñoso.'),
            casa: mockDef('Lugar para vivir.'),
            libro: mockDef('Conjunto de páginas.'),
            tren: mockDef('Transporte sobre raíles.'),
        });
        mockGenerateCrossword.mockReturnValue(LAYOUT);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('Play button is clickable and starting the game renders the crossword grid', async () => {
        render(
            <IntlProvider locale="es" messages={{}} onError={() => {}}>
                <CrossWordPuzzleGame />
            </IntlProvider>,
        );

        const playButton = screen.getByRole('button', { name: 'gamePlay' });
        expect(playButton).toBeEnabled();

        fireEvent.click(playButton);

        await waitFor(() => {
            expect(document.querySelectorAll('.crossword-grid-container input').length).toBeGreaterThan(0);
        });
    });

    test('every editable cell is labelled with its clue number and letter position, and every clue shows its number', async () => {
        await startGame();

        const labels = screen.getAllByRole('textbox').map((input) => input.getAttribute('aria-label'));

        labels.forEach((label) => expect(label).toMatch(/^Pista \d+, letra \d+(; Pista \d+, letra \d+)?$/));
        expect(labels).toContain('Pista 1, letra 3; Pista 2, letra 1');
        expect(within(screen.getByText(/maúlla/).closest('li')!).getByText('1')).toBeInTheDocument();
        expect(within(screen.getByText(/raíles/).closest('li')!).getByText('2')).toBeInTheDocument();
    });

    test('a typed letter marks its cell ✗ when wrong and ✓ when right, in the cell and in its label', async () => {
        await startGame();

        type('Pista 1, letra 2', 'q');

        const wrong = screen.getByRole('textbox', { name: 'Pista 1, letra 2, incorrecto' });
        expect(wrong.closest('.crossword-grid-item')).toHaveTextContent('✗');
        type('Pista 1, letra 2, incorrecto', 'a');
        const right = screen.getByRole('textbox', { name: 'Pista 1, letra 2, correcto' });
        expect(right.closest('.crossword-grid-item')).toHaveTextContent('✓');
    });

    test('completing the crossword shows live results only after the last letter, with the numbered words, and Play again starts a new puzzle', async () => {
        await startGame();

        type('Pista 1, letra 2', 'a');
        type('Pista 1, letra 3; Pista 2, letra 1', 't');
        type('Pista 1, letra 4', 'o');
        type('Pista 2, letra 2', 'r');
        type('Pista 2, letra 3', 'e');
        expect(screen.queryByText('¡Enhorabuena! ¡Has completado el crucigrama!')).toBeNull();
        type('Pista 2, letra 4', 'n');

        const live = screen.getByText('¡Enhorabuena! ¡Has completado el crucigrama!').closest<HTMLElement>('[aria-live="polite"]');
        expect(live).not.toBeNull();
        const items = within(live!).getAllByRole('listitem');
        expect(items).toHaveLength(2);
        expect(items[0]).toHaveTextContent(/^1\. GATO/);
        expect(items[1]).toHaveTextContent(/^2\. TREN/);
        const callsBefore = mockGetDefinitions.mock.calls.length;
        fireEvent.click(screen.getByRole('button', { name: 'Jugar otra vez' }));
        expect(await screen.findByRole('textbox', { name: 'Pista 1, letra 2' })).toBeEnabled();
        expect(mockGetDefinitions.mock.calls.length).toBeGreaterThan(callsBefore);
        expect(document.querySelector('.crossword-grid-container')).not.toHaveTextContent('✓');
    });

    test('a cell where two words start shows both clue numbers', async () => {
        mockGenerateCrossword.mockReturnValue([
            { word: 'tren', position: { row: 0, col: 0 }, direction: 'horizontal' },
            { word: 'torre', position: { row: 0, col: 0 }, direction: 'vertical' },
        ]);
        await startGame();

        const numbers = Array.from(document.querySelectorAll('.crossword-cell-number')).map((el) => el.textContent);
        expect(numbers).toEqual(['1/2']);
    });

    test.each([
        ['the definitions fail to load', true],
        ['the words cannot be laid out', false],
    ])('when no crossword can be built because %s, a load error shows instead of the grid', async (_case, fetchFails) => {
        if (fetchFails) {
            mockGetDefinitions.mockResolvedValue(null);
            // The real generator runs on the empty pool: the fetch failure alone must lead to the error.
            mockGenerateCrossword.mockImplementation(jest.requireActual('@utils/CrosswordGenerator').generateCrossword);
        } else {
            mockGenerateCrossword.mockReturnValue(null);
        }
        render(
            <IntlProvider locale="es" messages={GeneralTranslations.es} onError={() => {}}>
                <CrossWordPuzzleGame />
            </IntlProvider>,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Jugar' }));

        expect(await screen.findByText(GeneralTranslations.es.gameLoadError)).toBeInTheDocument();
        expect(screen.queryAllByRole('textbox')).toHaveLength(0);
    });
});
