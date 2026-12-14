import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { WordBuilderCopy } from '@config/games/wordBuilder';
import { createGamesConfig } from '@hooks/useGamesConfig';
import { useWordsContext } from '@store/WordsContext';
import useWordBuilder from '@games/wordBuilder/useWordBuilder';
import UI from '@games/wordBuilder/UI';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getFullWordSet: jest.fn().mockResolvedValue(new Set<string>(['gato', 'pato', 'sopa'])),
}));
jest.mock('@config/translations/Letters', () => ({
    consonants: { es: ['g', 't', 'p', 's'], en: ['g', 't', 'p', 's'] },
    vowels: ['a', 'o'],
}));
jest.mock('@hooks/useWordProcessor', () => ({
    useWordProcessor: () => ({
        filterWordsByLetters: async (_letters: string[], allWords: string[]) => allWords.slice(0, 3),
    }),
}));

const mockUseWordsContext = useWordsContext as jest.Mock;
const gameConfig = createGamesConfig('es', WordBuilderCopy)!;

const WordBuilderGame = () => {
    const gameLogic = useWordBuilder();
    return <UI gameConfig={gameConfig} {...gameLogic} />;
};

describe('WordBuilder UI', () => {
    beforeEach(() => {
        mockUseWordsContext.mockReturnValue({
            locale: 'es',
            gameLevel: 'beginner',
            error: null,
            setError: jest.fn(),
            setLoadingProgress: jest.fn(),
        });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('Play button becomes clickable once words load and starting the game renders the letter tiles with a live words counter', async () => {
        render(
            <IntlProvider locale="es" messages={{}} onError={() => {}}>
                <WordBuilderGame />
            </IntlProvider>,
        );

        await waitFor(() => {
            expect(screen.getByRole('button', { name: 'gamePlay' })).toBeEnabled();
        });
        const playButton = screen.getByRole('button', { name: 'gamePlay' });

        fireEvent.click(playButton);

        await waitFor(() => {
            expect(document.querySelectorAll('.letter-tile')).toHaveLength(6);
        });
        expect(document.querySelector('.total-words')!.closest('[aria-live="polite"]')).not.toBeNull();
    });

    test('finding every word empties the counter and lists them all; generating new letters clears the found list and recounts the words', async () => {
        render(
            <IntlProvider locale="es" messages={{}} onError={() => {}}>
                <WordBuilderGame />
            </IntlProvider>,
        );
        await waitFor(() => {
            expect(screen.getByRole('button', { name: 'gamePlay' })).toBeEnabled();
        });
        fireEvent.click(screen.getByRole('button', { name: 'gamePlay' }));
        await waitFor(() => {
            expect(document.querySelector('.total-words')).toHaveTextContent('3');
        });

        const tiles = within(document.querySelector<HTMLElement>('.word-builder-letters')!);
        for (const word of ['gato', 'pato', 'sopa']) {
            [...word].forEach((letter) => fireEvent.click(tiles.getByText(letter.toUpperCase())));
            fireEvent.click(screen.getByRole('button', { name: 'gameCheckWord' }));
        }

        expect(document.querySelector('.total-words')).toHaveTextContent('0');
        expect(document.querySelector('.word-builder-found-words')).toHaveTextContent('gato - pato - sopa');

        fireEvent.click(screen.getByRole('button', { name: 'gameWordBuilderGenerate' }));
        await waitFor(() => {
            expect(document.querySelector('.total-words')).toHaveTextContent('3');
            expect(screen.getByRole('button', { name: 'gameWordBuilderGenerate' })).toBeEnabled();
        });
        expect(document.querySelector('.word-builder-found-words')).toBeEmptyDOMElement();
    });
});
