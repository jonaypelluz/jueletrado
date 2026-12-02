'use client';

import React, { ChangeEvent, FC } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ICell } from '@models/interfaces';
import { GameConfig, SelectedWord } from '@models/types';
import { useFeedbackLabel } from '@components/FeedbackMark';
import GameResults from '@components/GameResults';
import GameRules from '@components/GameRules';
import Hero from '@components/Hero';
import WiktionaryCredit from '@components/WiktionaryCredit';
import '@styles/Buttons.scss';
import '@styles/CrossWordPuzzle.scss';

type CrossWordPuzzleUIProps = {
    gameConfig: GameConfig;
    gridSize: number;
    gridSizePixels: number;
    gameLevel: string | null;
    completedWords: Set<string>;
    crossword: ICell[][];
    selectedWords: SelectedWord;
    isGameStarted: boolean;
    isGenerating: boolean;
    isComplete: boolean;
    showWiktionaryCredit?: boolean;
    loadError: boolean;
    lastCheckCorrect: boolean | null;
    checkCount: number;
    checkCellValue: (i: number, j: number) => (event: ChangeEvent<HTMLInputElement>) => void;
    handleGameStartClick: () => void;
};

const hexToRgb = (hex: string): string => {
    hex = hex.replace(/^#/, '');

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    return `${r}, ${g}, ${b}`;
};

const UI: FC<CrossWordPuzzleUIProps> = ({
    gameConfig,
    gridSize,
    gridSizePixels,
    gameLevel,
    completedWords,
    crossword,
    selectedWords,
    isGameStarted,
    isGenerating,
    isComplete,
    showWiktionaryCredit = false,
    loadError,
    lastCheckCorrect,
    checkCount,
    checkCellValue,
    handleGameStartClick,
}) => {
    const intl = useIntl();
    const feedbackLabel = useFeedbackLabel();
    /** Clue numbers and letter positions of the cell, plus its ✓/✗ state. */
    const cellLabel = (cell: ICell): string => {
        const label = (cell.clues ?? [])
            .map(({ clue, position }) => intl.formatMessage({ id: 'gameCrossWordCellLabel' }, { clue, position }))
            .join('; ');
        return cell.isCorrect || cell.isWrong ? feedbackLabel(label, !!cell.isCorrect) : label;
    };
    // Phones size cells from the viewport (CrossWordPuzzle.scss sets --crossword-cell); desktop keeps gridSizePixels.
    const cellSize = `var(--crossword-cell, ${gridSizePixels}px)`;
    return (
        <>
            <Hero
                image={gameConfig.imgSrc}
                title={gameConfig.title}
                subtitle={gameConfig.description}
            >
                {!gameLevel ? (
                    <button className="btn-primary game-btn" disabled>
                        <FormattedMessage id="gameSelectLevel" />
                    </button>
                ) : isGenerating ? (
                    <button className="btn-primary game-btn" disabled>
                        <FormattedMessage id="gameCrossWordGenerating" />
                    </button>
                ) : (
                    <button
                        className="btn-primary game-btn"
                        onClick={handleGameStartClick}
                    >
                        <FormattedMessage id="gamePlay" />
                    </button>
                )}
            </Hero>
            <div className="crossword-wrapper">
            <div className="crossword-live" aria-live="polite">
                <span key={checkCount} className="visually-hidden">
                    {lastCheckCorrect !== null && (
                        <FormattedMessage id={lastCheckCorrect ? 'feedbackCorrect' : 'feedbackIncorrect'} />
                    )}
                </span>
                {isGameStarted && !isGenerating && isComplete && (
                    <GameResults
                        verdict={<FormattedMessage id="gameCrossWordComplete" />}
                        items={Object.entries(selectedWords)
                            .sort(([, a], [, b]) => a.number - b.number)
                            .map(([word, data]) => ({
                                correct: true,
                                content: `${data.number}. ${word.toUpperCase()} — ${data.displayDefinition}`,
                            }))}
                        onPlayAgain={handleGameStartClick}
                    />
                )}
            </div>
            {isGameStarted ? (
                isGenerating ? (
                    <div className="crossword-loading">
                        <div className="spinner" />
                        <p><FormattedMessage id="gameCrossWordGenerating" /></p>
                    </div>
                ) : loadError ? (
                    <p className="load-error">
                        <FormattedMessage id="gameLoadError" />
                    </p>
                ) :
                <div className="crossword-container">
                    <div className="crossword-sidebar">
                        <ul>
                            {Object.entries(selectedWords).map(([word, data]) => (
                                <li key={word} className={completedWords.has(word) ? 'completed' : ''}>
                                    <span
                                        className="crossword-clue-number"
                                        style={{ backgroundColor: data.color, color: data.textColor }}
                                    >
                                        {data.number}
                                    </span>
                                    {data.displayDefinition}
                                </li>
                            ))}
                        </ul>
                        {showWiktionaryCredit && <WiktionaryCredit />}
                    </div>
                    <div
                        className="crossword-grid-container"
                        style={
                            {
                                '--crossword-cols': gridSize,
                                gridTemplateColumns: `repeat(${gridSize}, ${cellSize})`,
                            } as React.CSSProperties
                        }
                    >
                        {crossword.map((row, i) =>
                            row.map((cell, j) => (
                                <div
                                    key={`${i}-${j}`}
                                    className="crossword-grid-item"
                                    style={{
                                        width: cellSize,
                                        height: cellSize,
                                    }}
                                >
                                    {cell.filled ? (
                                        cell.isHint ? (
                                            <span
                                                className="crossword-hint-cell"
                                                style={{
                                                    width: cellSize,
                                                    height: cellSize,
                                                    backgroundColor: '#fff',
                                                    borderColor: '#000',
                                                    borderWidth: 3,
                                                    borderStyle: 'solid',
                                                }}
                                            >
                                                {cell.char.toUpperCase()}
                                            </span>
                                        ) : (
                                            <input
                                                type="text"
                                                aria-label={cellLabel(cell)}
                                                maxLength={1}
                                                disabled={isComplete || !!cell.isLocked}
                                                onKeyDown={(e) => { if (/\d/.test(e.key)) e.preventDefault(); }}
                                                onChange={(event) => checkCellValue(i, j)(event)}
                                                style={{
                                                    width: cellSize,
                                                    height: cellSize,
                                                    backgroundColor: `rgba(${hexToRgb(cell.color)}, 0.3)`,
                                                    borderColor: cell.color,
                                                    borderWidth: 3,
                                                    borderStyle: 'solid',
                                                    textTransform: 'uppercase',
                                                    color: 'black',
                                                    display: 'flex',
                                                    textAlign: 'center',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    position: 'relative',
                                                }}
                                            />
                                        )
                                    ) : (
                                        ''
                                    )}
                                    {cell.startNumbers && (
                                        <span className="crossword-cell-number" aria-hidden="true">
                                            {cell.startNumbers.join('/')}
                                        </span>
                                    )}
                                    {!cell.isHint && (cell.isCorrect || cell.isWrong) && (
                                        <span className="crossword-cell-mark" aria-hidden="true">
                                            {cell.isCorrect ? '✓' : '✗'}
                                        </span>
                                    )}
                                </div>
                            )),
                        )}
                    </div>
                </div>
            ) : (
                <GameRules {...gameConfig.gameRules} />
            )}
            </div>
        </>
    );
};

export default UI;
