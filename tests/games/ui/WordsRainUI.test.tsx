import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { GeneralTranslations } from '@config/translations/General';
import { WordsRainCopy } from '@config/games/wordsRain';
import { createGamesConfig } from '@hooks/useGamesConfig';
import StorageService from '@store/StorageService';
import { useWordsContext } from '@store/WordsContext';
import useWordsRain from '@games/wordsRain/useWordsRain';
import UI from '@games/wordsRain/UI';

jest.mock('@store/WordsContext');
jest.mock('@services/WordsService', () => ({
    getFullWordSet: jest.fn().mockResolvedValue(new Set<string>(['gato', 'perro', 'pato'])),
    getSessionWords: jest.fn().mockResolvedValue(['gato', 'perro', 'pato']),
}));
// Each word gets one misspelling `<word>x`; with no shuffle, keys 0 and 1 fall as «gato» (ok) and «gatox» (ko).
jest.mock('@utils/WordGameProcessor', () => {
    return jest.fn().mockImplementation(() => ({
        processWord: (word: string) => [word],
        processWordWithAccent: (word: string) => [word, `${word}x`],
    }));
});
jest.mock('@utils/Shuffle', () => ({
    shuffle: <T,>(items: T[]) => items,
}));

const mockUseWordsContext = useWordsContext as jest.Mock;
const gameConfig = createGamesConfig('es', WordsRainCopy)!;

const WordsRainGame = () => {
    const gameLogic = useWordsRain();
    return <UI gameConfig={gameConfig} {...gameLogic} />;
};

type UIProps = React.ComponentProps<typeof UI>;

const baseProps: UIProps = {
    gameConfig,
    error: null,
    timer: 0,
    gameLevel: 'beginner',
    isLoading: false,
    showButton: true,
    gameStarted: false,
    isFreezing: false,
    isLevelUp: false,
    heartsFlash: false,
    fallingWords: [],
    hearts: 15,
    totalHearts: 15,
    speed: 1,
    incorrectWords: [],
    wrapperRef: React.createRef<HTMLDivElement>(),
    handleGameStartClick: jest.fn(),
    handleWordClick: jest.fn(),
    animationHasEnded: jest.fn(),
    gameEnded: false,
    survivedSeconds: 0,
    lastClick: null,
};

describe('WordsRain UI', () => {
    beforeAll(() => {
        Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
            configurable: true,
            value: 800,
        });
    });

    beforeEach(() => {
        mockUseWordsContext.mockReturnValue({
            locale: 'es',
            gameLevel: 'beginner',
            error: null,
            setError: jest.fn(),
            setLoading: jest.fn(),
            setLoadingProgress: jest.fn(),
        });
        jest.spyOn(StorageService, 'getItem').mockReturnValue(null);
        jest.spyOn(StorageService, 'setItem').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
        jest.clearAllMocks();
    });

    const startGame = async () => {
        render(
            <IntlProvider locale="es" messages={{}} onError={() => {}}>
                <WordsRainGame />
            </IntlProvider>,
        );

        await waitFor(() => {
            expect(screen.getByRole('button', { name: 'gamePlay' })).toBeEnabled();
        });
        const playButton = screen.getByRole('button', { name: 'gamePlay' });

        jest.useFakeTimers();
        fireEvent.click(playButton);
    };

    test('Play button becomes clickable once words load and starting the game makes words rain', async () => {
        await startGame();

        act(() => {
            jest.advanceTimersByTime(5000);
        });

        const fallingWords = document.querySelectorAll('.words-rain-word');
        expect(fallingWords.length).toBeGreaterThan(0);
    });

    test('a clicked word is echoed in the live feedback line with ✓ on a hit and ✗ on a miss', async () => {
        await startGame();
        act(() => {
            jest.advanceTimersByTime(10_000);
        });

        fireEvent.click(document.querySelector('[data-word-key="0"]')!);
        const hit = screen.getByText('✓').closest('[aria-live="polite"]');
        expect(hit).toHaveTextContent(/gato.*✓.*feedbackCorrect/);

        fireEvent.click(document.querySelector('[data-word-key="1"]')!);
        const miss = screen.getByText('✗').closest('[aria-live="polite"]');
        expect(miss).toHaveTextContent(/gatox.*✗.*feedbackIncorrect/);
    });

    test('after a game ends the live results show the time survived, the missed words and Play again; never before', () => {
        const handleGameStartClick = jest.fn();
        const endedProps = {
            ...baseProps,
            gameEnded: true,
            survivedSeconds: 42,
            lastClick: null,
            incorrectWords: [
                { word: 'gatx', correct: 'ko', correctWord: 'gato' },
                { word: 'perro', correct: 'ok', correctWord: 'perro' },
            ],
            handleGameStartClick,
        };
        const renderWith = (props: typeof endedProps) => (
            <IntlProvider locale="es" messages={GeneralTranslations.es} onError={() => {}}>
                <UI {...props} />
            </IntlProvider>
        );
        const { rerender } = render(renderWith(endedProps));

        expect(screen.getByText('Has aguantado 42 s').closest('[aria-live="polite"]')).not.toBeNull();
        const items = screen.getAllByRole('listitem');
        expect(items[0]).toHaveTextContent(/gatx.*gato.*✗/);
        expect(items[1]).toHaveTextContent(/No viste.*perro.*✗/);
        fireEvent.click(screen.getByRole('button', { name: 'Jugar otra vez' }));
        expect(handleGameStartClick).toHaveBeenCalledTimes(1);

        rerender(renderWith({ ...endedProps, gameEnded: false }));
        expect(screen.queryByRole('button', { name: 'Jugar otra vez' })).not.toBeInTheDocument();
        expect(screen.queryByText('Has aguantado 42 s')).not.toBeInTheDocument();
        expect(screen.queryByText(/No viste/)).not.toBeInTheDocument();
    });
});
