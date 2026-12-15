'use client';

import { useEffect, useRef, useState } from 'react';
import { NonAccentedVowels } from '@config/AccentRules';
import { consonants, vowels } from '@config/translations/Letters';
import { useWordProcessor } from '@hooks/useWordProcessor';
import Logger from '@services/Logger';
import { getFullWordSet, getWordRecords } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';
import { isWithinLevel } from '@utils/WordQuery';

const NUMBER_OF_VOWELS = 2;
const NUMBER_OF_CONSONANTS = 4;
// The letters are drawn again while fewer words than this are to find, at most MAX_LETTER_DRAWS times.
const MIN_WORDS_TO_FIND = 5;
const MAX_LETTER_DRAWS = 10;

type Draw = { letters: string[]; candidates: string[]; toFind: string[] };

const useWordBuilder = () => {
    const { locale, error, gameLevel, setError, setLoadingProgress } = useWordsContext();
    const [isLoadingWords, setIsLoadingWords] = useState(false);
    const wordProcessor = useWordProcessor(locale);

    const [letters, setLetters] = useState<string[]>([]);
    const [tempWord, setTempWord] = useState<string>('');
    // words: still to find, served at the game level or below; candidates: every valid word the letters build.
    const [words, setWords] = useState<string[]>([]);
    const [candidates, setCandidates] = useState<string[]>([]);
    const [allWords, setAllWords] = useState<string[]>([]);
    const [foundWords, setFoundWords] = useState<string[]>([]);
    const [isInvalidWord, setIsInvalidWord] = useState<boolean>(false);
    const invalidTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    // Bumped by every draw and level change: a draw that finishes after a newer one or a level change is dropped.
    const drawIdRef = useRef(0);

    const getRandomLetters = <T,>(array: T[], numberOfElements: number): T[] => {
        const shuffledArray = [...array];

        for (let i = shuffledArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]];
        }

        return shuffledArray.slice(0, numberOfElements);
    };

    /** One draw of letters: the valid words they build and, of those, the ones served at the game level or below. */
    const drawLetters = async (): Promise<Draw> => {
        const drawn = [...getRandomLetters(consonants[locale], NUMBER_OF_CONSONANTS), ...getRandomLetters(vowels, NUMBER_OF_VOWELS)];
        let expandedLetters = drawn;
        if (locale === 'es') {
            // We have to add accented vowels to the possible words in spanish or catalan
            expandedLetters = drawn.flatMap((letter: string) =>
                NonAccentedVowels[letter.toLowerCase()]
                    ? [letter, NonAccentedVowels[letter.toLowerCase()]]
                    : [letter],
            );
        }
        const drawCandidates = await wordProcessor.filterWordsByLetters(expandedLetters, allWords);
        return { letters: drawn, candidates: drawCandidates, toFind: await wordsWithinLevel(drawCandidates) };
    };

    /** The candidates served at the game level or below; every candidate when their records cannot be read. */
    const wordsWithinLevel = async (wordCandidates: string[]): Promise<string[]> => {
        try {
            const records = await getWordRecords(wordCandidates, locale);
            if (records.length === 0) return wordCandidates;
            const inLevel = new Set(records.filter((record) => isWithinLevel(record.level, gameLevel)).map((record) => record.word));
            return wordCandidates.filter((word) => inLevel.has(word));
        } catch (readError) {
            Logger.error('Error reading the word builder records:', readError);
            return wordCandidates;
        }
    };

    const handleGameStartClick = async () => {
        const drawId = ++drawIdRef.current;
        setIsLoadingWords(true);
        try {
            // Draw again while too few words are to find; after MAX_LETTER_DRAWS play the draw with the most.
            let best = await drawLetters();
            for (let draw = 1; draw < MAX_LETTER_DRAWS && best.toFind.length < MIN_WORDS_TO_FIND; draw++) {
                const next = await drawLetters();
                if (next.toFind.length > best.toFind.length) best = next;
            }
            if (drawId !== drawIdRef.current) return;
            // The new round replaces the old one at once, so the old letters never show with an empty list.
            setLetters(best.letters);
            setCandidates(best.candidates);
            setWords(best.toFind);
            setFoundWords([]);
            setTempWord('');
        } catch (drawError) {
            Logger.error('Error drawing the word builder letters:', drawError);
        } finally {
            setIsLoadingWords(false);
        }
    };

    const generateAccentedVariations = (word: string): string[] => {
        const variations: string[] = [word];

        for (let i = 0; i < word.length; i++) {
            const char = word[i];
            if (NonAccentedVowels[char]) {
                const accentedChar = NonAccentedVowels[char];
                const accentedWord = word.substring(0, i) + accentedChar + word.substring(i + 1);
                variations.push(accentedWord);
            }
        }

        return variations;
    };

    const handleCheckWordClick = () => {
        let found = false;
        const wordVariations = generateAccentedVariations(tempWord);
        for (const variation of wordVariations) {
            if (words.includes(variation)) {
                setFoundWords((currentFoundWords: string[]) => [...currentFoundWords, variation]);
                setWords((currentWords: string[]) =>
                    currentWords.filter((word) => word !== variation),
                );
                found = true;
            }
        }
        if (!found) {
            // A valid word above the game level counts as found; the words to find stay as they are.
            const outOfLevel = wordVariations.find((variation) => candidates.includes(variation) && !foundWords.includes(variation));
            if (outOfLevel) {
                setFoundWords((currentFoundWords: string[]) => [...currentFoundWords, outOfLevel]);
                found = true;
            }
        }
        if (!found && tempWord) {
            if (invalidTimerRef.current) clearTimeout(invalidTimerRef.current);
            setIsInvalidWord(true);
            invalidTimerRef.current = setTimeout(() => {
                setIsInvalidWord(false);
                setTempWord('');
            }, 800);
            return;
        }
        setTempWord('');
    };

    const handleDeleteLastLetter = () => {
        setTempWord(prev => prev.slice(0, -1));
    };

    const handleClearWord = () => {
        setTempWord('');
    };

    const handleLetterClick = (letter: string) => {
        setTempWord((currentTempWord: string) => currentTempWord + letter);
    };

    // The words to find depend on the level: a level change ends the round.
    useEffect(() => {
        drawIdRef.current++;
        setLetters([]);
        setCandidates([]);
        setWords([]);
        setFoundWords([]);
        setTempWord('');
    }, [gameLevel]);

    useEffect(() => {
        if (!gameLevel) return;

        const fetchAllWords = async () => {
            const wordSet = await getFullWordSet(locale, setError, setLoadingProgress);
            if (wordSet.size > 0) {
                setAllWords([...wordSet]);
            }
        };

        if (allWords.length === 0) {
            setIsLoadingWords(true);
            fetchAllWords().then(() => setIsLoadingWords(false));
        }
    }, [gameLevel]);

    return {
        error,
        gameLevel,
        isLoading: isLoadingWords,
        words,
        letters,
        tempWord,
        foundWords,
        isInvalidWord,
        handleGameStartClick,
        handleLetterClick,
        handleCheckWordClick,
        handleDeleteLastLetter,
        handleClearWord,
    };
};

export default useWordBuilder;
