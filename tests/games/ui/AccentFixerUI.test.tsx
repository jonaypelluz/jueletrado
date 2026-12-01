import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { GeneralTranslations } from '@config/translations/General';
import { createGamesConfig } from '@hooks/useGamesConfig';
import UI from '@games/accentFixer/UI';

const gameConfig = createGamesConfig('es', 'accentFixer')!;

// café is shown as «cafe»: the accent goes on the «e» (index 3).
const CAFE = { original: 'café', displayed: 'cafe', accentIndex: 3, vowelIndices: [1, 3] };
// casa takes no accent: the right answer is «No lleva tilde».
const CASA = { original: 'casa', displayed: 'casa', accentIndex: -1, vowelIndices: [1, 3] };

type UIProps = React.ComponentProps<typeof UI>;

const baseProps: UIProps = {
    gameConfig,
    error: null,
    countdown: 30,
    gameLevel: 'beginner',
    isLevelLoading: false,
    showButton: false,
    challenges: [CAFE],
    currentIndex: 0,
    gameStarted: true,
    hasBeenPlayed: true,
    correctAnswers: 0,
    incorrectAnswers: [],
    pendingResult: null,
    isLoading: false,
    handleGameStartClick: jest.fn(),
    handleVowelClick: jest.fn(),
    handleNoAccentClick: jest.fn(),
};

const renderUI = (props: Partial<UIProps> = {}) =>
    render(
        <IntlProvider locale="es" messages={GeneralTranslations.es} onError={() => {}}>
            <UI {...baseProps} {...props} />
        </IntlProvider>,
    );

describe('AccentFixer UI', () => {
    test.each([
        ['hit on the accented letter', CAFE, { clickedIndex: 3, correctIndex: 3 }, 'e', null],
        ['miss on another vowel', CAFE, { clickedIndex: 1, correctIndex: 3 }, 'e', 'a'],
        ['miss on «No lleva tilde»', CAFE, { clickedIndex: -2, correctIndex: 3 }, 'e', 'No lleva tilde'],
        ['miss on a word without accent', CASA, { clickedIndex: 1, correctIndex: -1 }, 'No lleva tilde', 'a'],
    ])('marks the answer with ✓/✗ and accessible text, not only a colour (%s)', (_case, challenge, pendingResult, correctName, incorrectName) => {
        renderUI({ challenges: [challenge], pendingResult });

        const correct = screen.getByRole('button', { name: `${correctName}, correcto` });
        expect(correct).toHaveTextContent('✓');
        if (incorrectName === null) {
            expect(screen.queryByRole('button', { name: /, incorrecto$/ })).not.toBeInTheDocument();
        } else {
            expect(screen.getByRole('button', { name: `${incorrectName}, incorrecto` })).toHaveTextContent('✗');
        }
    });

    test('announces the score in a polite live region', () => {
        renderUI({ correctAnswers: 3 });

        expect(screen.getByText('3').closest('[aria-live="polite"]')).not.toBeNull();
    });
});
