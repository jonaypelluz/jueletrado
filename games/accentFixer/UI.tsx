'use client';

import React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { GameConfig } from '@models/types';
import { AccentChallenge } from '@utils/AccentGameProcessor';
import FeedbackMark, { useFeedbackLabel } from '@components/FeedbackMark';
import GameRules from '@components/GameRules';
import Hero from '@components/Hero';
import '@styles/Buttons.scss';

type PendingResult = { clickedIndex: number; correctIndex: number };

type AccentFixerUIProps = {
    gameConfig: GameConfig;
    error: Error | null;
    countdown: number;
    gameLevel: string | null;
    isLevelLoading: boolean;
    showButton: boolean;
    challenges: AccentChallenge[] | null;
    currentIndex: number;
    gameStarted: boolean;
    hasBeenPlayed: boolean;
    correctAnswers: number;
    incorrectAnswers: [string, string][];
    pendingResult: PendingResult | null;
    isLoading: boolean;
    handleGameStartClick: () => void;
    handleVowelClick: (index: number) => void;
    handleNoAccentClick: () => void;
};

const UI: React.FC<AccentFixerUIProps> = ({
    gameConfig,
    error,
    countdown,
    gameLevel,
    isLevelLoading,
    showButton,
    challenges,
    currentIndex,
    gameStarted,
    hasBeenPlayed,
    correctAnswers,
    incorrectAnswers,
    pendingResult,
    isLoading,
    handleGameStartClick,
    handleVowelClick,
    handleNoAccentClick,
}) => {
    const intl = useIntl();
    const feedbackLabel = useFeedbackLabel();
    const challenge = challenges?.[currentIndex] ?? null;

    const noAccentResult = (() => {
        if (pendingResult === null) return null;
        if (pendingResult.correctIndex === -1) return true;
        if (pendingResult.clickedIndex === -2) return false;
        return null;
    })();
    const noAccentClassName = `btn-default accent-fixer-no-accent${
        noAccentResult === null ? '' : noAccentResult ? ' correct' : ' incorrect'
    }`;
    const isPlaying = gameStarted && challenge !== null;

    return (
        <>
            <Hero
                image={gameConfig.imgSrc}
                title={gameConfig.title}
                subtitle={gameConfig.description}
            >
                {!gameLevel || isLevelLoading ? (
                    <button className="btn-primary game-btn" disabled>
                        <FormattedMessage id="gameSelectLevel" />
                    </button>
                ) : isLoading ? (
                    <button className="btn-primary game-btn" disabled>
                        <FormattedMessage id="gamePlay" />
                    </button>
                ) : showButton ? (
                    <button className="btn-primary game-btn" onClick={handleGameStartClick}>
                        <FormattedMessage id="gamePlay" />
                    </button>
                ) : (
                    <p className="game-timer">
                        {countdown} <FormattedMessage id="gameSeconds" />
                    </p>
                )}
            </Hero>
            <div className="accent-fixer-game">
                <div className="accent-fixer-game-inner">
                    {!hasBeenPlayed || !gameLevel ? (
                        <GameRules {...gameConfig.gameRules} />
                    ) : (
                        <>
                            {isPlaying && (
                                <>
                                    <div className="accent-fixer-score" aria-live="polite">{correctAnswers}</div>
                                    <p className="accent-fixer-word-label">{challenge.displayed}</p>
                                    <div className="accent-fixer-word">
                                        {challenge.displayed.split('').map((char, index) => {
                                            const isVowel = challenge.vowelIndices.includes(index);
                                            let className = 'accent-fixer-letter';
                                            if (isVowel) className += ' vowel';
                                            let result: boolean | null = null;
                                            if (pendingResult !== null) {
                                                if (index === pendingResult.correctIndex) result = true;
                                                else if (index === pendingResult.clickedIndex) result = false;
                                            }
                                            if (result !== null) className += result ? ' correct' : ' incorrect';
                                            return (
                                                <button
                                                    key={index}
                                                    className={className}
                                                    disabled={!isVowel || pendingResult !== null}
                                                    aria-label={result === null ? undefined : feedbackLabel(char, result)}
                                                    onClick={() => handleVowelClick(index)}
                                                >
                                                    {char}
                                                    {result !== null && <FeedbackMark correct={result} />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <button
                                        className={noAccentClassName}
                                        disabled={pendingResult !== null}
                                        aria-label={
                                            noAccentResult === null
                                                ? undefined
                                                : feedbackLabel(intl.formatMessage({ id: 'gameAccentNoAccent' }), noAccentResult)
                                        }
                                        onClick={handleNoAccentClick}
                                    >
                                        <FormattedMessage id="gameAccentNoAccent" />
                                        {noAccentResult !== null && <FeedbackMark correct={noAccentResult} />}
                                    </button>
                                </>
                            )}
                            <div aria-live="polite">
                                {!isPlaying && (
                                    <div className="results-wrapper">
                                        {error && <p className="load-error">{error.message}</p>}
                                        {incorrectAnswers.length === 0 ? (
                                            <p className="results-verdict results-verdict--perfect">
                                                <FormattedMessage id="gameAccentResultPerfect" />
                                            </p>
                                        ) : incorrectAnswers.length < 5 ? (
                                            <p className="results-verdict results-verdict--few">
                                                <FormattedMessage
                                                    id="gameAccentResultFew"
                                                    values={{ count: incorrectAnswers.length }}
                                                />
                                            </p>
                                        ) : (
                                            <p className="results-verdict results-verdict--many">
                                                <FormattedMessage id="gameAccentResultMany" />
                                            </p>
                                        )}
                                        {incorrectAnswers.length > 0 && (
                                            <>
                                                <div>
                                                    <em className="results-title">
                                                        <FormattedMessage id="incorrectWords" />
                                                    </em>
                                                    <strong className="results-title text-danger">
                                                        {incorrectAnswers.length}
                                                    </strong>
                                                </div>
                                                {incorrectAnswers.map(([displayed, original], index) => (
                                                    <div key={index}>
                                                        <span className="results-ko text-danger">{displayed}</span>
                                                        {' → '}
                                                        <strong className="results-ok text-success">{original}</strong>
                                                    </div>
                                                ))}
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
};

export default UI;
