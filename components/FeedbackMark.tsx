'use client';

import React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

type FeedbackMarkProps = {
    correct: boolean;
};

/** Non-colour hit/miss mark: an `aria-hidden` ✓/✗ plus visually-hidden ", correcto/incorrecto". Place it after the text it marks. */
const FeedbackMark: React.FC<FeedbackMarkProps> = ({ correct }) => (
    <span className={`feedback-mark feedback-mark--${correct ? 'correct' : 'incorrect'}`}>
        <span aria-hidden="true">{correct ? '✓' : '✗'}</span>
        <span className="visually-hidden">
            , <FormattedMessage id={correct ? 'feedbackCorrect' : 'feedbackIncorrect'} />
        </span>
    </span>
);

/**
 * `aria-label` for a control that shows a FeedbackMark: "gato, correcto" (syllableSplitter `gapLabel` pattern).
 * A label keeps the control's name exact; name-from-content can add a space around the nested spans.
 */
export const useFeedbackLabel = () => {
    const intl = useIntl();
    return (text: string, correct: boolean): string =>
        `${text}, ${intl.formatMessage({ id: correct ? 'feedbackCorrect' : 'feedbackIncorrect' })}`;
};

export default FeedbackMark;
