'use client';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import FeedbackMark from '@components/FeedbackMark';

export type GameResultItem = { correct: boolean; content: React.ReactNode };

type GameResultsProps = {
    verdict: React.ReactNode;
    items: GameResultItem[];
    onPlayAgain: () => void;
    isLoading?: boolean;
    listTitle?: React.ReactNode;
    className?: string;
};

/** Shared end screen: verdict, ✓/✗ list and Play again. The game renders it inside its own always-mounted `aria-live` wrapper. */
const GameResults: React.FC<GameResultsProps> = ({ verdict, items, onPlayAgain, isLoading, listTitle, className }) => (
    <div className={`results-wrapper game-results${className ? ` ${className}` : ''}`}>
        <h2 className="results-verdict">{verdict}</h2>
        {listTitle && <div>{listTitle}</div>}
        <ul className="game-results-list">
            {items.map((item, index) => (
                <li key={index} className="game-results-item">
                    {item.content}
                    <FeedbackMark correct={item.correct} />
                </li>
            ))}
        </ul>
        <button className="btn-primary game-btn" disabled={isLoading} onClick={onPlayAgain}>
            <FormattedMessage id="gamePlayAgain" />
        </button>
    </div>
);

export default GameResults;
