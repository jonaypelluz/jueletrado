'use client';

import React, { useEffect, useRef } from 'react';
import { FormattedMessage } from 'react-intl';
import { GameConfig, QuizDefinition } from '@models/types';
import GameResults from '@components/GameResults';
import GameRules from '@components/GameRules';
import Hero from '@components/Hero';
import WiktionaryCredit from '@components/WiktionaryCredit';
import { formatDefinition } from '@utils/DefinitionPicker';
import '@styles/Buttons.scss';

type SelectedAnswersType = { [key: string]: boolean };

type DefinitionMasterUIProps = {
    gameConfig: GameConfig;
    gameLevel: string | null;
    isGameStarted: boolean;
    isLoadingLetter: boolean;
    isLetterDisabled: (letter: string) => boolean;
    isNextButtonActive: boolean;
    isQuizFinished: boolean;
    loadError: boolean;
    letters: readonly string[];
    quizWord: string;
    quizWords: QuizDefinition[][];
    quizScore: number;
    quizResults: { word: string; correct: boolean }[];
    currentQuizIndex: number;
    selectedAnswers: SelectedAnswersType;
    showWiktionaryCredit?: boolean;
    handleLetterClick: (letter: string) => Promise<void>;
    handleGameStartClick: () => void;
    handleResetLetterClick: () => void;
    handleQuizWordClick: (word: string | undefined, isCorrect: boolean) => void;
    handleNextQuizWord: () => void;
};

const UI: React.FC<DefinitionMasterUIProps> = ({
    gameConfig,
    gameLevel,
    isGameStarted,
    isLoadingLetter,
    isLetterDisabled,
    isNextButtonActive,
    isQuizFinished,
    loadError,
    letters,
    quizWord,
    quizWords,
    quizScore,
    quizResults,
    currentQuizIndex,
    selectedAnswers,
    showWiktionaryCredit = false,
    handleLetterClick,
    handleGameStartClick,
    handleResetLetterClick,
    handleQuizWordClick,
    handleNextQuizWord,
}) => {
    // After Next a phone stays scrolled down where the button was: bring the new word back into view (below the fixed
    // header, html scroll-padding-top). 'nearest' leaves the page alone when the word is already on screen.
    const quizHeadingRef = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        quizHeadingRef.current?.scrollIntoView({ block: 'nearest' });
    }, [quizWord]);

    const showQuiz =
        !isQuizFinished &&
        quizWords.length > 0 &&
        quizWords[currentQuizIndex] !== undefined;

    return (
        <>
            <Hero
                image={gameConfig.imgSrc}
                title={gameConfig.title}
                subtitle={gameConfig.description}
            >
                {isGameStarted && (quizWords.length !== 0 || isQuizFinished) && (
                    <button className="btn-default game-btn" onClick={handleResetLetterClick}>
                        <FormattedMessage id="gameQuizWordChoose" />
                    </button>
                )}
                {!isGameStarted && (
                    !gameLevel ? (
                        <button className="btn-primary game-btn" disabled>
                            <FormattedMessage id="gameSelectLevel" />
                        </button>
                    ) : (
                        <button className="btn-primary game-btn" onClick={handleGameStartClick}>
                            <FormattedMessage id="gamePlay" />
                        </button>
                    )
                )}
            </Hero>
            <div className="definition-master-wrapper">
                <div className="definition-master-inner">
                    {isGameStarted ? (
                        <>
                            {!isQuizFinished && (
                                <>
                                    {loadError && (
                                        <p className="load-error">
                                            <FormattedMessage id="gameLoadError" />
                                        </p>
                                    )}
                                    {quizWords.length === 0 && !loadError &&
                                        letters.map((letter: string, index: number) => {
                                            const disabled = isLetterDisabled(letter) || isLoadingLetter;
                                            return (
                                                <button
                                                    className={`letter-btn${isLetterDisabled(letter) ? ' letter-btn--disabled' : ''}`}
                                                    key={index}
                                                    disabled={disabled}
                                                    onClick={() => handleLetterClick(letter)}
                                                >
                                                    {letter.toUpperCase()}
                                                </button>
                                            );
                                        })
                                    }
                                    {showQuiz && (
                                        <div className="definition-master-quiz">
                                            <h2 ref={quizHeadingRef}>
                                                <FormattedMessage id="gameQuizWord" values={{ quizWord }} />
                                            </h2>
                                            {quizWords[currentQuizIndex].map((word: QuizDefinition, index: number) => {
                                                const isCorrect = selectedAnswers[word.word];
                                                let buttonClass = 'definition-btn';
                                                if (isCorrect !== undefined) {
                                                    buttonClass += isCorrect ? ' correct-answer' : ' incorrect-answer';
                                                }
                                                return (
                                                    <button
                                                        className={buttonClass}
                                                        key={index}
                                                        onClick={() => handleQuizWordClick(word.word, word.isCorrect)}
                                                    >
                                                        {isCorrect !== undefined && !isCorrect && (
                                                            <strong>{word.word}: </strong>
                                                        )}
                                                        {formatDefinition(word.definition)}.
                                                    </button>
                                                );
                                            })}
                                            {isNextButtonActive && (
                                                <button
                                                    className="btn-primary next-btn"
                                                    onClick={handleNextQuizWord}
                                                >
                                                    <FormattedMessage id="gameQuizWordNextWord" />
                                                </button>
                                            )}
                                            {showWiktionaryCredit && <WiktionaryCredit />}
                                        </div>
                                    )}
                                </>
                            )}
                            <div aria-live="polite">
                                {isQuizFinished && (
                                    <GameResults
                                        verdict={
                                            <FormattedMessage
                                                id="gameQuizFinishedScore"
                                                values={{ score: quizScore, total: quizWords.length }}
                                            />
                                        }
                                        items={quizResults.map((result) => ({ correct: result.correct, content: result.word }))}
                                        onPlayAgain={handleResetLetterClick}
                                        isLoading={isLoadingLetter}
                                    />
                                )}
                            </div>
                        </>
                    ) : (
                        <GameRules {...gameConfig.gameRules} />
                    )}
                </div>
            </div>
        </>
    );
};

export default UI;
