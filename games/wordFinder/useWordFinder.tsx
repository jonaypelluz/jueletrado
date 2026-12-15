'use client';

import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { NonAccentedVowels } from '@config/AccentRules';
import { WORD_LENGTH_BY_LEVEL } from '@games/wordFinder/config';
import Logger from '@services/Logger';
import { fetchConfig } from '@config/WordGroupConfig';
import { getSessionWords } from '@services/WordsService';
import StorageService from '@store/StorageService';
import { useWordsContext } from '@store/WordsContext';

const GAME_TIMER: Record<string, number> = { beginner: 270, intermediate: 180, advanced: 135 };

const useWordFinder = () => {
    const { locale, gameLevel, error, setError } = useWordsContext();
    const [isLoadingWords, setIsLoadingWords] = useState<boolean>(false);

    const [countdown, setCountdown] = useState<number>(0);
    const [showButton, setShowButton] = useState<boolean>(false);
    const [words, setWords] = useState<string[]>([]);
    const [word, setWord] = useState<string | undefined>();
    const [letters, setLetters] = useState<string[]>([]);
    const [foundWords, setFoundWords] = useState<{ word: string; found: boolean }[]>([]);
    // True only once a game ends on its own (time up or out of words): gates the results.
    const [gameEnded, setGameEnded] = useState<boolean>(false);

    const [enteredLetters, setEnteredLetters] = useState<string[]>([]);
    const [isWordComplete, setIsWordComplete] = useState<boolean>(false);
    const [attempts, setAttempts] = useState<string[][]>([]);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    // Incremented at each game end: the fetch effect then draws the next game's batch.
    const [round, setRound] = useState(0);
    const playingRef = useRef(false);
    // `<locale>:<level>` of the current words: an empty batch replays them only within the same scope.
    const wordsScopeRef = useRef<string | null>(null);

    /** Ends a running game without drawing a new batch (the level or locale changed). */
    const stopGame = (): void => {
        if (!playingRef.current) return;
        playingRef.current = false;
        setGameEnded(false);
        setCountdown(0);
        setWord(undefined);
        setLetters([]);
        setEnteredLetters([]);
        setAttempts([]);
    };

    /**
     * Ends a running game (time up or out of words) and draws the next game's batch.
     * `unfinishedWord`: the word still on screen when time ran out, recorded as not found.
     */
    const endGame = (unfinishedWord?: string): void => {
        if (!playingRef.current) return;
        if (unfinishedWord) {
            setFoundWords((prevFoundWords) => [...prevFoundWords, { word: unfinishedWord, found: false }]);
        }
        stopGame();
        setGameEnded(true);
        setIsLoadingWords(true);
        setRound((prev) => prev + 1);
    };

    const generateWord = () => {
        const newWords = [...words];

        if (newWords.length > 0) {
            const removedWord = newWords.shift()!;
            setWords(newWords);
            setWord(removedWord);
        } else {
            endGame();
        }
    };

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>, index: number): void => {
        const newEnteredLetters = enteredLetters.slice();
        const value = event.target.value.toUpperCase();

        newEnteredLetters[index] = value.charAt(0);
        setEnteredLetters(newEnteredLetters);

        event.target.value = value.charAt(0);
        event.target.blur();

        let nextIndex = index + 1;
        while (nextIndex < letters.length && newEnteredLetters[nextIndex]) {
            nextIndex++;
        }
        if (nextIndex < letters.length) {
            inputRefs.current[nextIndex]?.focus();
        }
    };

    const compareLetters = (letter1: string, letter2: string): boolean => {
        const lowerLetter1 = letter1.toLowerCase();
        const lowerLetter2 = letter2.toLowerCase();
        const accentedVariant = NonAccentedVowels[lowerLetter1] || lowerLetter1;
        return lowerLetter1 === lowerLetter2 || accentedVariant === lowerLetter2;
    };

    const nextWord = (word: string, found: boolean): void => {
        setFoundWords((prevFoundWords: { word: string; found: boolean }[]) => [
            ...prevFoundWords,
            { word, found },
        ]);

        setAttempts([]);
        setEnteredLetters([]);
        setIsWordComplete(false);
        setWord(undefined);
        inputRefs.current.forEach((input: HTMLInputElement | null) => {
            if (input) input.value = '';
        });

        generateWord();
    };

    const handleCheckClick = (): void => {
        const currentWord = enteredLetters.join('');
        const isMatch =
            word &&
            currentWord.length === word.length &&
            currentWord
                .split('')
                .every((letter: string, index: number) => compareLetters(letter, word[index]));

        setEnteredLetters([]);
        setIsWordComplete(false);

        if (isMatch) {
            nextWord(word, isMatch);
        } else {
            const newAttempts = [...attempts, enteredLetters];

            if (word && newAttempts.length >= letters.length) {
                nextWord(word, false);
                return;
            }

            setAttempts(newAttempts);

            const prefilledLetters = enteredLetters.map((letter, index) =>
                getClassForLetter(letter, index) === 'ok' ? letter : ''
            );
            setEnteredLetters(prefilledLetters);

            inputRefs.current.forEach((input, index) => {
                if (input) input.value = prefilledLetters[index] ?? '';
            });

            const firstEmptyIndex = prefilledLetters.findIndex((l) => l === '');
            if (firstEmptyIndex >= 0) {
                inputRefs.current[firstEmptyIndex]?.focus();
            }
        }
    };

    const getClassForLetter = (attemptLetter: string, index: number): string => {
        if (compareLetters(attemptLetter, letters[index])) {
            return 'ok';
        } else if (letters.some((letter: string) => compareLetters(attemptLetter, letter))) {
            return 'not-ok';
        }
        return 'ko';
    };

    const handleGameStartClick = (): void => {
        playingRef.current = true;
        setGameEnded(false);
        // No words left (an empty batch): draw a new one instead of starting a game without a word.
        if (words.length === 0) {
            endGame();
            return;
        }
        generateWord();
        setFoundWords([]);
        setCountdown(GAME_TIMER[gameLevel ?? ''] ?? GAME_TIMER.intermediate);
        setShowButton(false);
        setIsWordComplete(false);
    };

    useEffect(() => {
        if (enteredLetters.length > 0) {
            setIsWordComplete(enteredLetters.join('').length === letters.length);
        }
    }, [enteredLetters]);

    useEffect(() => {
        if (isWordComplete) {
            handleCheckClick();
        }
    }, [isWordComplete]);

    useEffect(() => {
        if (letters.length > 0) {
            inputRefs.current = inputRefs.current.slice(0, letters.length);
        }
    }, [letters]);

    useEffect(() => {
        if (word) {
            const theLetters = word.split('');
            setLetters(theLetters);
        }
    }, [word]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (countdown > 0) {
            interval = setInterval(() => {
                setCountdown((prevCountdown: number) => prevCountdown - 1);
            }, 1000);
        } else if (countdown === 0) {
            endGame(word);
        }

        return () => clearInterval(interval);
    }, [countdown]);

    useEffect(() => {
        if (!gameLevel) return;
        stopGame();
        setShowButton(false);

        const scope = `${locale}:${gameLevel}`;
        let cancelled = false;
        const fetchWords = async () => {
            setIsLoadingWords(true);
            try {
                const sessionWords = await getSessionWords(
                    StorageService.WORDS_FINDER,
                    10,
                    { locale, level: gameLevel, count: fetchConfig(StorageService.WORDS_FINDER).count, ...WORD_LENGTH_BY_LEVEL[gameLevel] },
                    setError,
                    20,
                );
                // A newer level, locale or game took over while this batch was loading.
                if (cancelled) return;

                if (sessionWords.length > 0) {
                    setWords(sessionWords);
                    wordsScopeRef.current = scope;
                    setShowButton(true);
                } else {
                    const errorMsg = 'No words found for word finder';
                    Logger.error(errorMsg);
                    // Keep Play for the same level and locale rather than no Play at all: with words left it replays them,
                    // with none left a click ends at once and draws again (a retry).
                    if (wordsScopeRef.current === scope) setShowButton(true);
                }
            } finally {
                if (!cancelled) setIsLoadingWords(false);
            }
        };

        fetchWords();
        return () => {
            cancelled = true;
        };
    }, [gameLevel, locale, round]);

    return {
        error,
        gameLevel,
        isLoading: isLoadingWords,
        showButton,
        word,
        letters,
        inputRefs,
        isWordComplete,
        foundWords,
        gameEnded,
        attempts,
        countdown,
        getClassForLetter,
        handleInputChange,
        handleCheckClick,
        handleGameStartClick,
    };
};

export default useWordFinder;
