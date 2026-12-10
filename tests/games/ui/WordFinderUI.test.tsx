import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { GeneralTranslations } from '@config/translations/General';
import { WordFinderCopy } from '@config/games/wordFinder';
import { createGamesConfig } from '@hooks/useGamesConfig';
import { getSessionWords } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';
import useWordFinder from '@games/wordFinder/useWordFinder';
import UI from '@games/wordFinder/UI';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getSessionWords: jest.fn(),
}));

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockGetSessionWords = getSessionWords as jest.Mock;
const gameConfig = createGamesConfig('es', WordFinderCopy)!;

const WordFinderGame = () => {
    const gameLogic = useWordFinder();
    return <UI gameConfig={gameConfig} {...gameLogic} />;
};

describe('WordFinder UI', () => {
    beforeEach(() => {
        mockUseWordsContext.mockReturnValue({
            locale: 'es',
            gameLevel: 'beginner',
            error: null,
            setError: jest.fn(),
        });
        mockGetSessionWords.mockResolvedValue(['gato']);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('Play button becomes clickable once words load and starting the game renders the letter inputs', async () => {
        render(
            <IntlProvider locale="es" messages={{}} onError={() => {}}>
                <WordFinderGame />
            </IntlProvider>,
        );

        await waitFor(() => {
            expect(screen.getByRole('button', { name: 'gamePlay' })).toBeEnabled();
        });
        const playButton = screen.getByRole('button', { name: 'gamePlay' });

        fireEvent.click(playButton);

        await waitFor(() => {
            expect(screen.getAllByRole('textbox')).toHaveLength(4);
        });
    });

    test('in English the letter boxes are labelled «Letter N»', async () => {
        mockUseWordsContext.mockReturnValue({ locale: 'en', gameLevel: 'beginner', error: null, setError: jest.fn() });
        const enGameConfig = createGamesConfig('en', WordFinderCopy)!;
        const EnglishGame = () => <UI gameConfig={enGameConfig} {...useWordFinder()} />;
        render(
            <IntlProvider locale="en" messages={GeneralTranslations.en} onError={() => {}}>
                <EnglishGame />
            </IntlProvider>,
        );
        await waitFor(() => expect(screen.getByRole('button', { name: 'Start' })).toBeEnabled());

        fireEvent.click(screen.getByRole('button', { name: 'Start' }));

        expect((await screen.findAllByRole('textbox'))[0]).toHaveAttribute('aria-label', 'Letter 1');
    });

    test('at the end the live results show how many words were found, each word marked, and a working Play again', async () => {
        render(
            <IntlProvider locale="es" messages={GeneralTranslations.es} onError={() => {}}>
                <WordFinderGame />
            </IntlProvider>,
        );
        await waitFor(() => expect(screen.getByRole('button', { name: 'Jugar' })).toBeEnabled());
        fireEvent.click(screen.getByRole('button', { name: 'Jugar' }));
        const inputs = await screen.findAllByRole('textbox');

        'gato'.split('').forEach((letter, index) => fireEvent.change(inputs[index], { target: { value: letter } }));

        const live = (await screen.findByText('Has encontrado 1 de 1')).closest<HTMLElement>('[aria-live="polite"]');
        expect(live).not.toBeNull();
        expect(within(live!).getByRole('listitem')).toHaveTextContent(/gato.*✓.*, correcto$/);
        await waitFor(() => expect(screen.getByRole('button', { name: 'Jugar otra vez' })).toBeEnabled());
        fireEvent.click(screen.getByRole('button', { name: 'Jugar otra vez' }));
        expect(await screen.findAllByRole('textbox')).toHaveLength(4);
    });

    test('when time runs out before any word is solved the results show the on-screen word as not found', async () => {
        jest.useFakeTimers();
        try {
            render(
                <IntlProvider locale="es" messages={GeneralTranslations.es} onError={() => {}}>
                    <WordFinderGame />
                </IntlProvider>,
            );
            await waitFor(() => expect(screen.getByRole('button', { name: 'Jugar' })).toBeEnabled());
            fireEvent.click(screen.getByRole('button', { name: 'Jugar' }));
            await screen.findAllByRole('textbox');

            for (let second = 0; second < 180; second++) {
                act(() => {
                    jest.advanceTimersByTime(1000);
                });
            }

            const live = (await screen.findByText('Has encontrado 0 de 1')).closest<HTMLElement>('[aria-live="polite"]');
            expect(live).not.toBeNull();
            expect(within(live!).getByRole('listitem')).toHaveTextContent(/gato.*✗.*, incorrecto$/);
            await waitFor(() => expect(screen.getByRole('button', { name: 'Jugar otra vez' })).toBeEnabled());
            fireEvent.click(screen.getByRole('button', { name: 'Jugar otra vez' }));
            expect(await screen.findAllByRole('textbox')).toHaveLength(4);
        } finally {
            jest.useRealTimers();
        }
    });

    test('switching level mid-round shows no results verdict', async () => {
        mockGetSessionWords.mockResolvedValue(['gato', 'perro']);
        const game = () => (
            <IntlProvider locale="es" messages={GeneralTranslations.es} onError={() => {}}>
                <WordFinderGame />
            </IntlProvider>
        );
        const { rerender } = render(game());
        await waitFor(() => expect(screen.getByRole('button', { name: 'Jugar' })).toBeEnabled());
        fireEvent.click(screen.getByRole('button', { name: 'Jugar' }));
        const inputs = await screen.findAllByRole('textbox');
        'gato'.split('').forEach((letter, index) => fireEvent.change(inputs[index], { target: { value: letter } }));
        await waitFor(() => expect(screen.getAllByRole('textbox')).toHaveLength(5));

        mockUseWordsContext.mockReturnValue({ locale: 'es', gameLevel: 'intermediate', error: null, setError: jest.fn() });
        rerender(game());

        await waitFor(() => expect(screen.queryAllByRole('textbox')).toHaveLength(0));
        expect(screen.queryByText(/Has encontrado/)).not.toBeInTheDocument();
    });
});
