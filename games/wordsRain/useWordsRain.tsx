'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import WordGameProcessor from '@utils/WordGameProcessor';
import { getPlayableOptions } from '@utils/SessionDraw';
import { FallingWordItem, RainWordItem } from '@models/types';
import Logger from '@services/Logger';
import { fetchConfig } from '@config/WordGroupConfig';
import { getFullWordSet, getSessionWords } from '@services/WordsService';
import StorageService from '@store/StorageService';
import { useWordsContext } from '@store/WordsContext';
import { shuffle } from '@utils/Shuffle';

const HEARTS = 15;
const WORD_WIDTH = 150;
const MIN_WORDS_PER_ITERATION = 1;
const MAX_WORDS_PER_ITERATION = 3;
const BASE_ANIMATION_DURATION = 12;
const ANIMATION_DECREASE_FACTOR = 0.35;
const MIN_ANIMATION_DURATION = 2;
const LEVEL_UP_INTERVAL = 10;
const BASE_SPAWN_INTERVAL = 5;
const MINIMUM_TIMER_SPEED = 1;
// Speed a game starts at, per level; it still gains 1 every LEVEL_UP_INTERVAL seconds.
const START_SPEED: Record<string, number> = { beginner: 1, intermediate: 6, advanced: 11 };
const GAME_OVER_FREEZE_MS = 600;
// Words drawn from the WORDS_RAIN queue per game; the queue is refetched in the background below this.
const RAIN_SESSION_SIZE = 50;
const RAIN_REFETCH_THRESHOLD = 50;

const useWordsRain = () => {
    const { locale, gameLevel, error, setError, setLoading, setLoadingProgress } = useWordsContext();
    const [isLoadingWords, setIsLoadingWords] = useState(false);
    const startSpeed = START_SPEED[gameLevel ?? ''] ?? MINIMUM_TIMER_SPEED;

    const [timer, setTimer] = useState(0);
    const [gameStarted, setGameStarted] = useState<boolean>(false);
    const [showButton, setShowButton] = useState<boolean>(false);
    const [words, setWords] = useState<RainWordItem[] | null>(null);
    const [incorrectWords, setIncorrectWords] = useState<RainWordItem[]>([]);
    const [speed, setSpeed] = useState<number>(1);
    const [fallingWords, setFallingWords] = useState<FallingWordItem[]>([]);
    const [hearts, setHearts] = useState<number>(HEARTS);
    const [isFreezing, setIsFreezing] = useState<boolean>(false);
    const [isLevelUp, setIsLevelUp] = useState<boolean>(false);
    const [heartsFlash, setHeartsFlash] = useState<boolean>(false);
    // A game has ended since the last start: the results show until the next one.
    const [gameEnded, setGameEnded] = useState<boolean>(false);
    // Seconds the last game lasted, kept before `resetBoard` zeroes the timer.
    const [survivedSeconds, setSurvivedSeconds] = useState<number>(0);
    const [lastClick, setLastClick] = useState<{ word: string; correct: boolean } | null>(null);
    // Incremented at each game end: the fetch effect then draws the next game's batch.
    const [round, setRound] = useState(0);

    const keyCountRef = useRef<number>(0);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const prevSpeedRef = useRef<number>(1);
    const freezeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const heartsFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const clickedKeysRef = useRef<Set<number>>(new Set());
    const isGameActiveRef = useRef<boolean>(false);
    // Refs to avoid stale closures in the game interval
    const timerRef = useRef<number>(0);
    const wordsRef = useRef<RainWordItem[] | null>(null);
    const handleGameLogicRef = useRef<() => void>(() => {});
    // `<locale>:<level>` of the current words: an empty batch replays them only within the same scope.
    const wordsScopeRef = useRef<string | null>(null);
    // Locale whose full word set has been loaded: only that first load (it may populate levels) drives the global flag.
    const fullSetLocaleRef = useRef<string | null>(null);

    // Keep wordsRef in sync
    useEffect(() => {
        wordsRef.current = words;
    }, [words]);

    useEffect(() => {
        isGameActiveRef.current = gameStarted;
    }, [gameStarted]);

    // Level-up flash
    useEffect(() => {
        if (speed > prevSpeedRef.current) {
            prevSpeedRef.current = speed;
            setIsLevelUp(true);
            const t = setTimeout(() => setIsLevelUp(false), 600);
            return () => clearTimeout(t);
        }
    }, [speed]);

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            if (freezeTimerRef.current) clearTimeout(freezeTimerRef.current);
            if (heartsFlashTimerRef.current) clearTimeout(heartsFlashTimerRef.current);
        };
    }, []);

    const triggerHeartsFlash = useCallback(() => {
        if (heartsFlashTimerRef.current) clearTimeout(heartsFlashTimerRef.current);
        setHeartsFlash(true);
        heartsFlashTimerRef.current = setTimeout(() => setHeartsFlash(false), 400);
    }, []);

    const resetBoard = useCallback(() => {
        setIsFreezing(false);
        setFallingWords([]);
        setHearts(HEARTS);
        setSpeed(startSpeed);
        setTimer(0);
        timerRef.current = 0;
        keyCountRef.current = 0;
        prevSpeedRef.current = startSpeed;
    }, [startSpeed]);

    const triggerGameOver = useCallback(() => {
        setGameStarted(false);
        setGameEnded(true);
        setSurvivedSeconds(timerRef.current);
        setIsFreezing(true);
        if (freezeTimerRef.current) clearTimeout(freezeTimerRef.current);
        freezeTimerRef.current = setTimeout(() => {
            resetBoard();
            setIsLoadingWords(true);
            setRound((prev) => prev + 1);
        }, GAME_OVER_FREEZE_MS);
    }, [resetBoard]);

    /** Ends a running (or freezing) game without drawing a new batch (the level or locale changed). */
    const stopGame = () => {
        if (freezeTimerRef.current) clearTimeout(freezeTimerRef.current);
        setGameStarted(false);
        setShowButton(false);
        resetBoard();
    };

    // Game-over detection
    useEffect(() => {
        if (hearts === 0 && gameStarted) {
            triggerGameOver();
        }
    }, [hearts, gameStarted, triggerGameOver]);

    const animationHasEnded = useCallback(
        (key: number, word: RainWordItem) => removeWord(key, word?.correct === 'ok', word),
        [],
    );

    const removeWord = (
        key: number,
        removeHeart: boolean,
        word: RainWordItem,
        skipFlash = false,
    ) => {
        if (!isGameActiveRef.current) return;
        if (removeHeart) {
            if (!skipFlash) triggerHeartsFlash();
            setIncorrectWords((prev) => [...prev, word]);
            setHearts((prevHearts) => Math.max(prevHearts - 1, 0));
        }
        setFallingWords((current) => current.filter((f) => f.key !== key));
    };

    const handleGameStartClick = () => {
        if (freezeTimerRef.current) clearTimeout(freezeTimerRef.current);
        setIsFreezing(false);
        setIncorrectWords([]);
        setShowButton(false);
        setGameStarted(true);
        setGameEnded(false);
        setLastClick(null);
        timerRef.current = 0;
        // The level's starting speed, with no level-up flash on the first tick.
        setSpeed(startSpeed);
        prevSpeedRef.current = startSpeed;
        clickedKeysRef.current = new Set();
    };

    const handleWordClick = (key: number, word: RainWordItem): void => {
        if (clickedKeysRef.current.has(key)) return;
        clickedKeysRef.current.add(key);
        setLastClick({ word: word.word, correct: word.correct === 'ok' });

        if (word?.correct === 'ko') {
            triggerHeartsFlash();
            const el = document.querySelector(`[data-word-key="${key}"]`);
            if (el) {
                el.classList.add('word-error');
                setTimeout(() => removeWord(key, true, word, true), 350);
            } else {
                removeWord(key, true, word, true);
            }
        } else {
            removeWord(key, false, word);
        }
    };

    const calculateTimerDivider = (gameSpeed: number): number => {
        // Steps down every 5 speed levels: 5→4→3→2→1
        // Each step lasts ~50s (5 levels × 10s/level)
        return Math.max(BASE_SPAWN_INTERVAL - Math.floor((gameSpeed - 1) / 5), MINIMUM_TIMER_SPEED);
    };

    const calculateAnimationDuration = (gameSpeed: number): number => {
        return Math.max(
            BASE_ANIMATION_DURATION - (gameSpeed - 1) * ANIMATION_DECREASE_FACTOR,
            MIN_ANIMATION_DURATION,
        );
    };

    const calculateAnimationPosition = (segmentIndex: number, totalSegments: number): number => {
        return Math.max((segmentIndex / totalSegments) * 100, 1);
    };

    const calculateGameSpeed = (currentTimer: number): number => {
        const gameSpeed = Math.floor(currentTimer / LEVEL_UP_INTERVAL) + startSpeed;
        setSpeed(gameSpeed);
        return gameSpeed;
    };

    const calculateNumberOfWords = (totalSegments: number): number => {
        const numOfWords =
            Math.floor(Math.random() * (MAX_WORDS_PER_ITERATION - MIN_WORDS_PER_ITERATION + 1)) +
            MIN_WORDS_PER_ITERATION;
        return numOfWords > totalSegments ? totalSegments : numOfWords;
    };

    const handleGameLogic = (): void => {
        // Use ref to always have the current timer value — avoids stale closure
        timerRef.current += 1;
        setTimer(timerRef.current);

        const currentTimer = timerRef.current;
        const gameSpeed = calculateGameSpeed(currentTimer);
        const timerDivider = calculateTimerDivider(gameSpeed);
        const tempKeyCount = keyCountRef.current;
        const currentWords = wordsRef.current;

        if (wrapperRef.current && currentWords && currentTimer % timerDivider === 0) {
            const totalSegments = Math.floor(wrapperRef.current.offsetWidth / WORD_WIDTH);
            const numberOfWords = calculateNumberOfWords(totalSegments);
            const animationDuration = calculateAnimationDuration(gameSpeed);

            const usedSegmentsInIteration = new Set<number>();

            for (let i = 0; i < numberOfWords; i++) {
                let segmentIndex;
                do {
                    segmentIndex = Math.floor(Math.random() * totalSegments);
                } while (usedSegmentsInIteration.has(segmentIndex));

                usedSegmentsInIteration.add(segmentIndex);

                const animationPosition = calculateAnimationPosition(segmentIndex, totalSegments);

                const key = tempKeyCount + i;
                const wordIndex = key % currentWords.length;
                const currentWord = currentWords[wordIndex];

                const newWord: FallingWordItem = {
                    key,
                    word: currentWord,
                    leftPercentage: animationPosition,
                    duration: animationDuration,
                    widthPx: WORD_WIDTH,
                };

                setFallingWords((prev) => [...prev, newWord]);
            }

            keyCountRef.current += numberOfWords;
        }
    };

    // Keep the ref current on every render so the interval always calls latest logic
    handleGameLogicRef.current = handleGameLogic;

    useEffect(() => {
        if (!gameLevel) return;
        stopGame();

        const scope = `${locale}:${gameLevel}`;
        let cancelled = false;
        // Play-again and level changes stay local: they must not toggle the global flag the level loader owns.
        let holdsGlobalLoading = false;
        const releaseGlobalLoading = () => {
            if (!holdsGlobalLoading) return;
            holdsGlobalLoading = false;
            setLoading(false);
        };
        const init = async () => {
            setIsLoadingWords(true);
            if (fullSetLocaleRef.current !== locale) {
                holdsGlobalLoading = true;
                setLoading(true);
            }
            try {
                const set = await getFullWordSet(locale, setError, setLoadingProgress);
                fullSetLocaleRef.current = locale;
                // Superseded: do not draw from the queue.
                if (cancelled) return;
                const processor = new WordGameProcessor(locale, set);

                const rain = fetchConfig(StorageService.WORDS_RAIN);
                const sessionWords = await getSessionWords(
                    StorageService.WORDS_RAIN,
                    RAIN_SESSION_SIZE,
                    { locale, level: gameLevel, count: rain.count, ...rain.query[gameLevel] },
                    setError,
                    RAIN_REFETCH_THRESHOLD,
                );
                // A newer level, locale or game took over while this batch was loading.
                if (cancelled) return;

                const finalGameWords = sessionWords
                    .map(w => getPlayableOptions(processor, w))
                    .filter((o): o is string[] => o !== null);
                if (finalGameWords.length > 0) {
                    const theGameWords = finalGameWords.flatMap((subArray) =>
                        subArray.map((word, index) => ({
                            word,
                            correct: index === 0 ? 'ok' : 'ko',
                            correctWord: subArray[0],
                        })),
                    );
                    // Shuffled so a correct word is not always followed by its own misspellings.
                    setWords(shuffle(theGameWords));
                    wordsScopeRef.current = scope;
                    setShowButton(true);
                } else {
                    const errorMsg = 'No words found for words rain';
                    setError(new Error(errorMsg));
                    Logger.error(errorMsg);
                    // Play again with the previous words of the same level and locale rather than no Play at all.
                    if (words && wordsScopeRef.current === scope) setShowButton(true);
                }
            } finally {
                if (!cancelled) setIsLoadingWords(false);
                releaseGlobalLoading();
            }
        };

        init();
        return () => {
            cancelled = true;
            // The global flag never sticks: a run that set it resets it on re-run or unmount.
            releaseGlobalLoading();
        };
    }, [gameLevel, locale, round]);

    // Interval only depends on gameStarted — uses ref to avoid stale closure and
    // prevent the interval from being torn down and recreated on every render.
    useEffect(() => {
        if (gameStarted) {
            const interval = setInterval(() => handleGameLogicRef.current(), 1000);
            return () => clearInterval(interval);
        }
    }, [gameStarted]);

    return {
        error,
        timer,
        gameLevel,
        isLoading: isLoadingWords,
        showButton,
        gameStarted,
        gameEnded,
        survivedSeconds,
        lastClick,
        isFreezing,
        isLevelUp,
        heartsFlash,
        fallingWords,
        hearts,
        totalHearts: HEARTS,
        speed,
        wrapperRef,
        incorrectWords,
        animationHasEnded,
        handleGameStartClick,
        handleWordClick,
    };
};

export default useWordsRain;
