'use client';

import { useEffect, useState } from 'react';
import { DEFINITION_LETTERS, LETTERS_WITHOUT_DEFINITIONS } from '@config/DefinitionConfig';
import { MIN_DEFINITIONS_BY_LEVEL, TOTAL_QUIZ_DEFINITIONS } from '@games/definitionMaster/config';
import { DefinitionWords, QuizDefinition } from '@models/types';
import { getDefinitions } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';
import { buildQuizOptions, clueDefinitionsForLevel, collapseSharedSenses } from '@utils/DefinitionPicker';

type SelectedAnswersType = { [key: string]: boolean };

const useDefinitionMaster = () => {
    const { locale, gameLevel } = useWordsContext();

    const [quizWord, setQuizWord] = useState<string>('');
    const [currentQuizIndex, setCurrentQuizIndex] = useState<number>(0);
    const [chosenWords, setChosenWords] = useState<DefinitionWords>({});
    const [isGameStarted, setIsGameStarted] = useState<boolean>(false);
    const [isQuizFinished, setIsQuizFinished] = useState<boolean>(false);
    const [isNextButtonActive, setIsNextButtonActive] = useState<boolean>(false);
    const [isLoadingLetter, setIsLoadingLetter] = useState<boolean>(false);
    const [loadError, setLoadError] = useState<boolean>(false);
    const [quizWords, setQuizWords] = useState<QuizDefinition[][]>([]);
    const [selectedAnswers, setSelectedAnswers] = useState<SelectedAnswersType>({});
    const [quizScore, setQuizScore] = useState<number>(0);
    // The first answer to each quiz word, in quiz order, for the results list.
    const [quizResults, setQuizResults] = useState<{ word: string; correct: boolean }[]>([]);
    const [wiktionaryWords, setWiktionaryWords] = useState<Set<string>>(new Set());

    const isLetterDisabled = (letter: string): boolean => {
        return LETTERS_WITHOUT_DEFINITIONS[locale]?.has(letter) ?? false;
    };

    const handleLetterClick = async (letter: string) => {
        setIsLoadingLetter(true);
        setLoadError(false);
        const minSenses = MIN_DEFINITIONS_BY_LEVEL[gameLevel ?? ''] ?? MIN_DEFINITIONS_BY_LEVEL.advanced;
        const words = await getDefinitions({ locale, firstLetter: letter, minSenses, level: gameLevel ?? undefined });
        setIsLoadingLetter(false);

        if (!words) {
            setLoadError(true);
            return;
        }

        // Collapse only words with a clue left, so a group whose representative has none still plays another member.
        const usableWords = Object.fromEntries(
            Object.entries(words).filter(([key, entry]) => clueDefinitionsForLevel(key, entry.definitions, gameLevel).length > 0),
        );
        const candidates = collapseSharedSenses(usableWords, locale);
        const preChosenWords: DefinitionWords = {};
        setWiktionaryWords(new Set(Object.keys(candidates).filter((key) => candidates[key].source === 'wiktionary')));
        for (const [key, entry] of Object.entries(candidates)) {
            preChosenWords[key] = clueDefinitionsForLevel(key, entry.definitions, gameLevel);
        }

        const theChosenWords: DefinitionWords = {};
        const availableKeys = Object.keys(preChosenWords);
        for (let i = availableKeys.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [availableKeys[i], availableKeys[j]] = [availableKeys[j], availableKeys[i]];
        }
        availableKeys.slice(0, 10).forEach((key) => {
            theChosenWords[key] = preChosenWords[key];
        });
        setChosenWords(theChosenWords);
    };

    const handleResetLetterClick = () => {
        setQuizWord('');
        setCurrentQuizIndex(0);
        setChosenWords({});
        setIsQuizFinished(false);
        setIsNextButtonActive(false);
        setQuizWords([]);
        setSelectedAnswers({});
        setQuizScore(0);
        setQuizResults([]);
        setLoadError(false);
    };

    const handleGameStartClick = () => {
        setIsGameStarted(true);
    };

    const setTheQuizWord = () => {
        if (currentQuizIndex >= Object.keys(quizWords).length) {
            setIsQuizFinished(true);
            setCurrentQuizIndex(0);
        } else {
            const word = quizWords[currentQuizIndex].find((qW: QuizDefinition) => qW.isCorrect);
            if (word !== undefined) {
                setQuizWord(word.word);
            }
        }
    };

    const handleQuizWordClick = (word: string | undefined, isCorrect: boolean) => {
        if (word === undefined) return;
        setQuizResults((prev) =>
            prev.length > currentQuizIndex ? prev : [...prev, { word: quizWord, correct: isCorrect }],
        );

        if (isCorrect) {
            setQuizScore(prev => prev + 1);
            setIsNextButtonActive(true);
            setSelectedAnswers((prev: SelectedAnswersType) => ({ ...prev, [word]: true }));
        } else {
            setSelectedAnswers((prev: SelectedAnswersType) => ({
                ...prev,
                [word]: false,
                [quizWord]: true,
            }));
            setIsNextButtonActive(true);
        }
    };

    const handleNextQuizWord = () => {
        const nextIndex = currentQuizIndex + 1;
        setIsNextButtonActive(false);
        setSelectedAnswers({});

        if (nextIndex >= quizWords.length) {
            setIsQuizFinished(true);
        } else {
            setCurrentQuizIndex(nextIndex);
        }
    };

    useEffect(() => {
        if (quizWords.length > 0) {
            setTheQuizWord();
        }
    }, [currentQuizIndex]);

    useEffect(() => {
        if (quizWords.length > 0 && quizWord === '') {
            setTheQuizWord();
        }
    }, [quizWords]);

    useEffect(() => {
        if (Object.keys(chosenWords).length !== 0) {
            const theQuizWords: QuizDefinition[][] = [];

            Object.keys(chosenWords).forEach((word) => {
                const wordDefinitions = buildQuizOptions(chosenWords, word, gameLevel, TOTAL_QUIZ_DEFINITIONS);
                theQuizWords.push(wordDefinitions);
            });

            setQuizWords(theQuizWords);
        }
    }, [chosenWords]);

    // CC BY-SA credit while a shown definition comes from Wiktionary.
    const showWiktionaryCredit = quizWords[currentQuizIndex]?.some((q) => wiktionaryWords.has(q.word)) ?? false;

    return {
        gameLevel,
        showWiktionaryCredit,
        isGameStarted,
        isLoadingLetter,
        isLetterDisabled,
        isNextButtonActive,
        isQuizFinished,
        loadError,
        letters: DEFINITION_LETTERS,
        quizWord,
        quizWords,
        quizScore,
        quizResults,
        currentQuizIndex,
        selectedAnswers,
        handleLetterClick,
        handleGameStartClick,
        handleResetLetterClick,
        handleQuizWordClick,
        handleNextQuizWord,
    };
};

export default useDefinitionMaster;
