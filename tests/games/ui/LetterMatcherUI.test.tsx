import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { GeneralTranslations } from '@config/translations/General';
import { LetterMatcherCopy } from '@config/games/letterMatcher';
import { createGamesConfig } from '@hooks/useGamesConfig';
import UI from '@games/letterMatcher/UI';

const gameConfig = createGamesConfig('es', LetterMatcherCopy)!;

// bote_a: the gap takes «ll», «y» is the wrong option.
const CHALLENGE = { word: 'botella', prefix: 'bote', gapAnswer: 'll', suffix: 'a', options: ['y', 'll'] };

type UIProps = React.ComponentProps<typeof UI>;

const baseProps: UIProps = {
    gameConfig,
    error: null,
    countdown: 30,
    gameLevel: 'beginner',
    isLevelLoading: false,
    showButton: false,
    challenges: [CHALLENGE],
    currentIndex: 0,
    gameStarted: true,
    hasBeenPlayed: true,
    correctAnswers: 0,
    incorrectAnswers: [],
    pendingResult: null,
    isLoading: false,
    handleGameStartClick: jest.fn(),
    handleOptionClick: jest.fn(),
};

const renderUI = (props: Partial<UIProps> = {}) =>
    render(
        <IntlProvider locale="es" messages={GeneralTranslations.es} onError={() => {}}>
            <UI {...baseProps} {...props} />
        </IntlProvider>,
    );

describe('LetterMatcher UI', () => {
    test('a hit marks the right option and the gap with ✓ and accessible text', () => {
        const { container } = renderUI({ pendingResult: { clickedOption: 'll', correct: true } });

        expect(screen.getByRole('button', { name: 'll, correcto' })).toHaveTextContent('✓');
        expect(screen.queryByRole('button', { name: /, incorrecto$/ })).not.toBeInTheDocument();
        expect(container.querySelector('.letter-matcher-gap')).toHaveTextContent(/ll.*✓.*, correcto/);
    });

    test('a miss marks the clicked option and the gap with ✗ and the right option with ✓', () => {
        const { container } = renderUI({ pendingResult: { clickedOption: 'y', correct: false } });

        expect(screen.getByRole('button', { name: 'y, incorrecto' })).toHaveTextContent('✗');
        expect(screen.getByRole('button', { name: 'll, correcto' })).toHaveTextContent('✓');
        expect(container.querySelector('.letter-matcher-gap')).toHaveTextContent(/y.*✗.*, incorrecto/);
    });

    test('announces the score in a polite live region', () => {
        renderUI({ correctAnswers: 3 });

        expect(screen.getByText('3').closest('[aria-live="polite"]')).not.toBeNull();
    });
});
