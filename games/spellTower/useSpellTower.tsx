'use client';

import { useEffect, useRef, useState } from 'react';
import WordGameProcessor from '@utils/WordGameProcessor';
import { drawUntil, getPlayableOptions } from '@utils/SessionDraw';
import Logger from '@services/Logger';
import { fetchConfig } from '@config/WordGroupConfig';
import { getFullWordSet, getSessionWords } from '@services/WordsService';
import StorageService from '@store/StorageService';
import { usePausableCountdown } from '@hooks/usePausableCountdown';
import { useWordsContext } from '@store/WordsContext';

type PendingResult = { clickedIndex: number; correctIndex: number };

const GAME_TIME: Record<string, number> = { beginner: 45, intermediate: 30, advanced: 22 };
const TOWER_WORDS = 15;

const useSpellTower = () => {
    const { locale, gameLevel, error, setError, setLoadingProgress } = useWordsContext();
    const [isLoadingWords, setIsLoadingWords] = useState(false);

    const [countdown, setCountdown] = useState<number>(0);
    const [showButton, setShowButton] = useState<boolean>(false);
    const [hasBeenPlayed, setHasBeenPlayed] = useState<boolean>(false);
    const [words, setWords] = useState<string[][] | null>(null);
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [gameStarted, setGameStarted] = useState<boolean>(false);
    const [randomizedVariations, setRandomizedVariations] = useState<string[]>([]);
    const [correctAnswers, setCorrectAnswers] = useState<number>(0);
    const [incorrectAnswers, setIncorrectAnswers] = useState<[string, string][]>([]);
    const [pendingResult, setPendingResult] = useState<PendingResult | null>(null);
    // Incremented at each game end: the fetch effect then draws the next game's batch.
    const [round, setRound] = useState(0);

    // Ref lets handleWordClick read current gameStarted without stale closure
    const gameStartedRef = useRef(gameStarted);
    const pendingRef = useRef(false);
    // `<locale>:<level>` of the current words: an empty batch replays them only within the same scope.
    const wordsScopeRef = useRef<string | null>(null);
    useEffect(() => { gameStartedRef.current = gameStarted; }, [gameStarted]);

    const endGame = () => {
        // The countdown and the last answer's timer can both end the game: draw only one new batch.
        if (!gameStartedRef.current) return;
        gameStartedRef.current = false;
        setGameStarted(false);
        setCountdown(0);
        setIsLoadingWords(true);
        setRound(prev => prev + 1);
    };

    /** Ends a running game without drawing a new batch (the level or locale changed). */
    const stopGame = () => {
        setGameStarted(false);
        setCountdown(0);
        setShowButton(false);
        setPendingResult(null);
        pendingRef.current = false;
    };

    const handleWordClick = (clickedIndex: number) => {
        if (!gameStartedRef.current || pendingRef.current) return;

        const correctWord = words?.[currentWordIndex]?.[0];
        const clickedWord = randomizedVariations[clickedIndex];

        if (!correctWord || !clickedWord) return;

        const correctIndex = randomizedVariations.indexOf(correctWord);

        if (clickedWord === correctWord) {
            setCorrectAnswers(prev => prev + 1);
        } else {
            setIncorrectAnswers(prev => [...prev, [clickedWord, correctWord]]);
            setCorrectAnswers(prev => Math.max(0, prev - 1));
        }

        pendingRef.current = true;
        setPendingResult({ clickedIndex, correctIndex });
    };

    useEffect(() => {
        if (!pendingResult) return;
        const timer = setTimeout(() => {
            pendingRef.current = false;
            setPendingResult(null);
            setCurrentWordIndex(prev => {
                const nextIndex = prev + 1;
                if (!words || nextIndex >= words.length) {
                    endGame();
                }
                return nextIndex;
            });
        }, 600);
        return () => clearTimeout(timer);
    }, [pendingResult]);

    useEffect(() => {
        if (words && currentWordIndex < words.length) {
            const currentVariations = [...words[currentWordIndex]];
            setRandomizedVariations(currentVariations.sort(() => Math.random() - 0.5));
        }
    }, [words, currentWordIndex]);

    useEffect(() => {
        if (!gameLevel) return;
        if (gameStartedRef.current) stopGame();
        setShowButton(false);

        const scope = `${locale}:${gameLevel}`;
        let cancelled = false;
        const fetchWords = async () => {
            setIsLoadingWords(true);
            try {
                const set = await getFullWordSet(locale, setError, setLoadingProgress);
                // Superseded: do not draw from the queue.
                if (cancelled) return;
                const processor = new WordGameProcessor(locale, set);

                // Larger pool — some words lose all invalid variants after dictionary validation
                const tower = fetchConfig(StorageService.WORDS_TOWER);
                const playable = await drawUntil(
                    () =>
                        getSessionWords(
                            StorageService.WORDS_TOWER,
                            TOWER_WORDS,
                            { locale, level: gameLevel, count: tower.count, ...tower.query[gameLevel] },
                            setError,
                            30,
                        ),
                    w => getPlayableOptions(processor, w),
                    items => items.length >= TOWER_WORDS,
                    () => cancelled,
                );
                // A newer level, locale or game took over while this batch was loading.
                if (playable === null) return;

                if (playable.length > 0) {
                    setWords(playable.slice(0, TOWER_WORDS));
                    wordsScopeRef.current = scope;
                    setShowButton(true);
                } else {
                    Logger.error('No words found for spell tower');
                    // Play again with the previous words of the same level and locale rather than no Play at all.
                    if (words && wordsScopeRef.current === scope) setShowButton(true);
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

    useEffect(() => {
        if (countdown <= 0 && gameStarted) endGame();
    }, [countdown, gameStarted]);

    // The feedback pause after an answer is outside the clock.
    usePausableCountdown(countdown, setCountdown, Boolean(pendingResult));

    const handleGameStartClick = () => {
        setHasBeenPlayed(true);
        setShowButton(false);
        setCurrentWordIndex(0);
        setCorrectAnswers(0);
        setIncorrectAnswers([]);
        setPendingResult(null);
        pendingRef.current = false;
        setCountdown(GAME_TIME[gameLevel ?? ''] ?? GAME_TIME.intermediate);
        setGameStarted(true);
    };

    return {
        error,
        countdown,
        gameLevel,
        showButton,
        words,
        gameStarted,
        hasBeenPlayed,
        correctAnswers,
        incorrectAnswers,
        currentWordIndex,
        randomizedVariations,
        pendingResult,
        isLoading: isLoadingWords,
        handleGameStartClick,
        handleWordClick,
    };
};

export default useSpellTower;
