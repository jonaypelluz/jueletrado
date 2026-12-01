'use client';

import { ChangeEvent, useState } from 'react';
import { CLUE_COLORS, GRID_SIZE, WORDS_PER_LEVEL } from '@games/crossWordPuzzle/config';
import { ICell } from '@models/interfaces';
import { DefinitionWords, SelectedWord, WordEntry } from '@models/types';
import Logger from '@services/Logger';
import { getDefinitions } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';
import { PlacedWord, generateCrossword } from '@utils/CrosswordGenerator';
import { formatDefinition, getDefinitionForLevel, mergeCrosswordClues } from '@utils/DefinitionPicker';

const GRID_SIZE_PX = 50;
const LETTERS_PER_BATCH = 6;
const MAX_GENERATION_BATCHES = 3;

const DEFAULT_WORD_COUNT = 4;

const letters: string[] = [
    'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
    'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
];

const matrixInitialState = (): ICell[][] =>
    Array(GRID_SIZE)
        .fill(null)
        .map(() =>
            Array(GRID_SIZE)
                .fill(null)
                .map(() => ({
                    char: '',
                    color: '',
                    filled: false,
                    isCorrect: false,
                    isHint: false,
                    isLocked: false,
                })),
        );

const useCrossWordPuzzle = () => {
    const { locale, gameLevel } = useWordsContext();

    const [selectedWords, setSelectedWords] = useState<SelectedWord>({});
    const [isGameStarted, setIsGameStarted] = useState<boolean>(false);
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [isComplete, setIsComplete] = useState<boolean>(false);
    const [crossword, setCrossword] = useState<ICell[][]>(matrixInitialState);
    const [completedWords, setCompletedWords] = useState<Set<string>>(new Set());
    const [showWiktionaryCredit, setShowWiktionaryCredit] = useState<boolean>(false);
    const [loadError, setLoadError] = useState<boolean>(false);
    const [lastCheckCorrect, setLastCheckCorrect] = useState<boolean | null>(null);
    // Bumped on each check so the UI re-announces a repeated result.
    const [checkCount, setCheckCount] = useState<number>(0);

    const resetCrossword = () => {
        setSelectedWords({});
        setCrossword(matrixInitialState());
        setIsComplete(false);
        setCompletedWords(new Set());
        setShowWiktionaryCredit(false);
        setLoadError(false);
        setLastCheckCorrect(null);
    };

    /** Clue senses by accent-stripped word, and the words whose entry comes from Wiktionary. */
    const getWordsFromRandomLetters = async (count: number): Promise<{ definitions: DefinitionWords; wiktionaryWords: Set<string> }> => {
        const shuffledLetters = [...letters].sort(() => 0.5 - Math.random()).slice(0, count);

        const promises = shuffledLetters.map((letter) => getDefinitions({ locale, firstLetter: letter, level: gameLevel ?? undefined }));
        const letterDefinitions = await Promise.all(promises);

        const mergedDefinitions = letterDefinitions.reduce<Record<string, WordEntry>>(
            (acc, definition) => ({ ...acc, ...(definition ?? {}) }),
            {},
        );

        return mergeCrosswordClues(mergedDefinitions, gameLevel);
    };

    /** Renders the generated layout into grid + clue state in a single pass. */
    const applyGeneratedCrossword = (placed: PlacedWord[], definitions: DefinitionWords, wiktionaryWords: Set<string>) => {
        const matrix = matrixInitialState();
        const availableColors = [...CLUE_COLORS];
        const newSelectedWords: SelectedWord = {};

        placed.forEach(({ word, position, direction }, index) => {
            const colorIndex = Math.floor(Math.random() * availableColors.length);
            const [{ background: color, text: textColor }] = availableColors.splice(colorIndex, 1);
            const number = index + 1;

            for (let i = 0; i < word.length; i++) {
                const row = direction === 'horizontal' ? position.row : position.row + i;
                const col = direction === 'horizontal' ? position.col + i : position.col;
                const existing = matrix[row][col];
                matrix[row][col] = {
                    ...existing,
                    char: word[i],
                    color: existing.filled ? '#808080' : color,
                    filled: true,
                    clues: [...(existing.clues ?? []), { clue: number, position: i + 1 }],
                    startNumbers: i === 0 ? [...(existing.startNumbers ?? []), number] : existing.startNumbers,
                };
            }

            const wordDefinitions = definitions[word] ?? [];
            newSelectedWords[word] = {
                definition: wordDefinitions,
                displayDefinition: formatDefinition(getDefinitionForLevel(wordDefinitions, gameLevel)?.definition ?? ''),
                position,
                direction,
                color,
                textColor,
                number,
            };
        });

        // Reveal the first letter of the first word as a hint.
        const { position: firstPosition } = placed[0];
        matrix[firstPosition.row][firstPosition.col] = {
            ...matrix[firstPosition.row][firstPosition.col],
            isHint: true,
            isCorrect: true,
        };

        setCrossword(matrix);
        setSelectedWords(newSelectedWords);
        setShowWiktionaryCredit(placed.some(({ word }) => wiktionaryWords.has(word)));
    };

    const handleGameStartClick = async () => {
        resetCrossword();
        setIsGameStarted(true);
        setIsGenerating(true);

        const targetCount = WORDS_PER_LEVEL[gameLevel ?? ''] ?? DEFAULT_WORD_COUNT;
        let built = false;

        try {
            // Each batch fetches definitions for a fresh random set of letters;
            // retry with a new batch when the pool can't produce a full layout.
            for (let batch = 0; batch < MAX_GENERATION_BATCHES; batch++) {
                const { definitions, wiktionaryWords } = await getWordsFromRandomLetters(LETTERS_PER_BATCH);
                const placed = generateCrossword(
                    Object.keys(definitions),
                    targetCount,
                    GRID_SIZE,
                );
                if (placed) {
                    applyGeneratedCrossword(placed, definitions, wiktionaryWords);
                    built = true;
                    return;
                }
            }
            Logger.error('Crossword generation failed after all batches');
        } finally {
            setLoadError(!built);
            setIsGenerating(false);
        }
    };

    const checkCellValue =
        (i: number, j: number) => (event: ChangeEvent<HTMLInputElement>) => {
            const value = event.target.value;
            const newCrossword = crossword.map((row) => [...row]);
            if (value.length === 0) {
                event.target.style.backgroundColor = '#ff4d4f';
                newCrossword[i][j] = { ...newCrossword[i][j], isCorrect: false, isWrong: false };
                setLastCheckCorrect(null);
            } else {
                const isCorrect = value.toLowerCase() === crossword[i][j].char.toLowerCase();
                if (isCorrect) {
                    event.target.style.backgroundColor = '#fff';
                    event.target.style.borderColor = '#000';
                    newCrossword[i][j] = { ...newCrossword[i][j], isCorrect: true, isLocked: true, isWrong: false };
                } else {
                    event.target.style.backgroundColor = '#ff4d4f';
                    newCrossword[i][j] = { ...newCrossword[i][j], isCorrect: false, isWrong: true };
                }
                setLastCheckCorrect(isCorrect);
                setCheckCount((prev) => prev + 1);
            }
            const lockedCrossword = checkCompletedWords(newCrossword);
            setCrossword(lockedCrossword);
            checkCrosswordComplete(lockedCrossword);
        };

    const checkCompletedWords = (matrix: ICell[][]): ICell[][] => {
        const newCompleted = new Set<string>();
        const updated = matrix.map((row) => [...row]);

        Object.entries(selectedWords).forEach(([wordKey, wordData]) => {
            let isCompleted = true;
            for (let i = 0; i < wordKey.length; i++) {
                const cell =
                    wordData.direction === 'horizontal'
                        ? matrix[wordData.position.row][wordData.position.col + i]
                        : matrix[wordData.position.row + i][wordData.position.col];
                if (!cell.isCorrect) {
                    isCompleted = false;
                    break;
                }
            }
            if (isCompleted) {
                newCompleted.add(wordKey);
                for (let i = 0; i < wordKey.length; i++) {
                    if (wordData.direction === 'horizontal') {
                        updated[wordData.position.row][wordData.position.col + i] = {
                            ...updated[wordData.position.row][wordData.position.col + i],
                            isLocked: true,
                        };
                    } else {
                        updated[wordData.position.row + i][wordData.position.col] = {
                            ...updated[wordData.position.row + i][wordData.position.col],
                            isLocked: true,
                        };
                    }
                }
            }
        });

        setCompletedWords(newCompleted);
        return updated;
    };

    const checkCrosswordComplete = (matrix: ICell[][]): void => {
        const allCorrect = matrix.every((row) =>
            row.every((cell) => !cell.filled || cell.isCorrect),
        );
        if (allCorrect) setIsComplete(true);
    };

    return {
        gridSize: GRID_SIZE,
        gridSizePixels: GRID_SIZE_PX,
        gameLevel,
        completedWords,
        crossword,
        selectedWords,
        isGameStarted,
        isGenerating,
        isComplete,
        showWiktionaryCredit,
        loadError,
        lastCheckCorrect,
        checkCount,
        checkCellValue,
        handleGameStartClick,
    };
};

export default useCrossWordPuzzle;
