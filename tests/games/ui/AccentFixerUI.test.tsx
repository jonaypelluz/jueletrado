import { act, fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { createGamesConfig } from '@hooks/useGamesConfig';
import { getSessionWords } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';
import useAccentFixer from '@games/accentFixer/useAccentFixer';
import UI from '@games/accentFixer/UI';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getFullWordSet: jest.fn().mockResolvedValue(new Set<string>()),
    getSessionWords: jest.fn(),
}));

const mockUseWordsContext = useWordsContext as jest.Mock;
const mockGetSessionWords = getSessionWords as jest.Mock;
const gameConfig = createGamesConfig('es', 'accentFixer')!;

const AccentFixerGame = () => {
    const gameLogic = useAccentFixer();
    return <UI gameConfig={gameConfig} {...gameLogic} />;
};

describe('AccentFixer UI', () => {
    beforeEach(() => {
        mockUseWordsContext.mockReturnValue({
            locale: 'es',
            gameLevel: 'beginner',
            isLoading: false,
            error: null,
            setError: jest.fn(),
            setLoadingProgress: jest.fn(),
        });
        mockGetSessionWords.mockResolvedValueOnce(['brazo']).mockResolvedValue([]);
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.clearAllMocks();
    });

    test('the results show the word the player chose next to the correct one', async () => {
        render(
            <IntlProvider locale="es" messages={{}} onError={() => {}}>
                <AccentFixerGame />
            </IntlProvider>,
        );

        jest.useFakeTimers();
        fireEvent.click(screen.getByRole('button', { name: 'gamePlay' }));
        const vowelA = await screen.findByRole('button', { name: 'a' });
        fireEvent.click(vowelA);
        // The result shows for 800 ms; with a single challenge the game then ends.
        act(() => { jest.advanceTimersByTime(800); });

        expect(document.querySelector('.results-ko')).toHaveTextContent('brázo');
        expect(document.querySelector('.results-ok')).toHaveTextContent('brazo');
    });
});
