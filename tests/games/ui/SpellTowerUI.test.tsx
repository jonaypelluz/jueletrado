import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { SpellTowerCopy } from '@config/games/spellTower';
import { createGamesConfig } from '@hooks/useGamesConfig';
import { useWordsContext } from '@store/WordsContext';
import useSpellTower from '@games/spellTower/useSpellTower';
import UI from '@games/spellTower/UI';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getFullWordSet: jest.fn().mockResolvedValue(new Set<string>(['gato', 'perro'])),
    getSessionWords: jest.fn().mockResolvedValue(['gato', 'perro']),
}));
jest.mock('@utils/WordGameProcessor', () => {
    return jest.fn().mockImplementation(() => ({
        processWord: (word: string) => [word, `${word}x`],
        processWordWithAccent: (word: string) => [word, `${word}á`],
    }));
});

const mockUseWordsContext = useWordsContext as jest.Mock;
const gameConfig = createGamesConfig('es', SpellTowerCopy)!;

const SpellTowerGame = () => {
    const gameLogic = useSpellTower();
    return <UI gameConfig={gameConfig} {...gameLogic} />;
};

describe('SpellTower UI', () => {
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

    test('Play button becomes clickable once words load and starting the game renders word variations', async () => {
        render(
            <IntlProvider locale="es" messages={{}} onError={() => {}}>
                <SpellTowerGame />
            </IntlProvider>,
        );

        await waitFor(() => {
            expect(screen.getByRole('button', { name: 'gamePlay' })).toBeEnabled();
        });
        const playButton = screen.getByRole('button', { name: 'gamePlay' });

        fireEvent.click(playButton);

        await waitFor(() => {
            expect(document.querySelectorAll('.variation-btn')).toHaveLength(2);
        });
    });

    const startGame = async () => {
        render(
            <IntlProvider locale="es" messages={{}} onError={() => {}}>
                <SpellTowerGame />
            </IntlProvider>,
        );
        await waitFor(() => {
            expect(screen.getByRole('button', { name: 'gamePlay' })).toBeEnabled();
        });
        fireEvent.click(screen.getByRole('button', { name: 'gamePlay' }));
        await waitFor(() => {
            expect(document.querySelectorAll('.variation-btn')).toHaveLength(2);
        });
    };

    test('a miss marks the clicked variation ✗ and the right one ✓, a hit only ✓, with accessible text', async () => {
        await startGame();

        fireEvent.click(screen.getByRole('button', { name: 'gatox' }));

        expect(screen.getByRole('button', { name: 'gatox, feedbackIncorrect' })).toHaveTextContent('✗');
        expect(screen.getByRole('button', { name: 'gato, feedbackCorrect' })).toHaveTextContent('✓');
        fireEvent.click(await screen.findByRole('button', { name: 'perro' }, { timeout: 2000 }));
        expect(screen.getByRole('button', { name: 'perro, feedbackCorrect' })).toHaveTextContent('✓');
        expect(screen.queryByRole('button', { name: /, feedbackIncorrect$/ })).not.toBeInTheDocument();
    });

    test('at the end the live results show the verdict, the missed word and a working Play again', async () => {
        await startGame();
        fireEvent.click(screen.getByRole('button', { name: 'gatox' }));
        fireEvent.click(await screen.findByRole('button', { name: 'perro' }, { timeout: 2000 }));

        const verdict = await screen.findByText('gameAccentResultFew', {}, { timeout: 2000 });

        const live = verdict.closest<HTMLElement>('[aria-live="polite"]');
        expect(live).not.toBeNull();
        const items = within(live!).getAllByRole('listitem');
        expect(items).toHaveLength(1);
        expect(items[0]).toHaveTextContent(/gatox.*gato.*✗.*feedbackIncorrect/);
        await waitFor(() => expect(screen.getByRole('button', { name: 'gamePlayAgain' })).toBeEnabled());
        fireEvent.click(screen.getByRole('button', { name: 'gamePlayAgain' }));
        await waitFor(() => {
            expect(document.querySelectorAll('.variation-btn')).toHaveLength(2);
        });
    });
});
