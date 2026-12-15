'use client';

import { useEffect, useRef, useState } from 'react';
import { AccentChallenge, accentVowelAt, buildChallenge } from '@utils/AccentGameProcessor';
import { drawUntil } from '@utils/SessionDraw';
import { CHALLENGE_COUNT, LEVEL_FETCH_OPTIONS } from '@games/accentFixer/config';
import Logger from '@services/Logger';
import { fetchConfig } from '@config/WordGroupConfig';
import { getFullWordSet, getSessionWords } from '@services/WordsService';
import StorageService from '@store/StorageService';
import { usePausableCountdown } from '@hooks/usePausableCountdown';
import { useWordsContext } from '@store/WordsContext';

type PendingResult = { clickedIndex: number; correctIndex: number };

const GAME_TIME: Record<string, number> = { beginner: 90, intermediate: 60, advanced: 45 };
const ACCENTED_RATIO = 0.8;

/** Picks up to `count` challenges, aiming for an 80/20 split of accented / non-accented words. */
const selectChallenges = (challenges: AccentChallenge[], count: number): AccentChallenge[] => {
    const accented = challenges.filter((c) => c.accentIndex !== -1);
    const unaccented = challenges.filter((c) => c.accentIndex === -1);

    const accentedCount = Math.min(Math.round(count * ACCENTED_RATIO), accented.length);
    const unaccentedCount = Math.min(count - accentedCount, unaccented.length);
    const selected = [...accented.slice(0, accentedCount), ...unaccented.slice(0, unaccentedCount)];

    const remaining = [...accented.slice(accentedCount), ...unaccented.slice(unaccentedCount)];
    for (const challenge of remaining) {
        if (selected.length >= count) break;
        selected.push(challenge);
    }

    return selected.sort(() => Math.random() - 0.5).slice(0, count);
};

const useAccentFixer = () => {
    const { locale, gameLevel, isLoading: isLevelLoading, error, setError, setLoadingProgress } = useWordsContext();
    const [isLoadingWords, setIsLoadingWords] = useState(false);

    const [countdown, setCountdown] = useState<number>(0);
    const [showButton, setShowButton] = useState<boolean>(false);
    const [hasBeenPlayed, setHasBeenPlayed] = useState<boolean>(false);
    const [challenges, setChallenges] = useState<AccentChallenge[] | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [gameStarted, setGameStarted] = useState<boolean>(false);
    const [correctAnswers, setCorrectAnswers] = useState<number>(0);
    const [incorrectAnswers, setIncorrectAnswers] = useState<[string, string][]>([]);
    const [pendingResult, setPendingResult] = useState<PendingResult | null>(null);

    // Ref lets handle*Click read current gameStarted without stale closure
    const gameStartedRef = useRef(gameStarted);
    const pendingRef = useRef(false);
    useEffect(() => { gameStartedRef.current = gameStarted; }, [gameStarted]);
    // Level and locale a Play load was started for; a load whose scope changed is discarded.
    const scopeRef = useRef(`${locale}:${gameLevel}`);
    useEffect(() => { scopeRef.current = `${locale}:${gameLevel}`; }, [locale, gameLevel]);
    // Latest Play load: a discarded load leaves the loading UI to a newer one.
    const loadIdRef = useRef(0);

    const endGame = () => {
        setGameStarted(false);
        setShowButton(true);
        setCountdown(0);
    };

    const handleVowelClick = (index: number) => {
        if (!gameStartedRef.current || pendingRef.current) return;

        const challenge = challenges?.[currentIndex];
        if (!challenge) return;

        if (index === challenge.accentIndex) {
            setCorrectAnswers((prev) => prev + 1);
        } else {
            setIncorrectAnswers((prev) => [...prev, [accentVowelAt(challenge.displayed, index), challenge.original]]);
            setCorrectAnswers((prev) => Math.max(0, prev - 1));
        }

        pendingRef.current = true;
        setPendingResult({ clickedIndex: index, correctIndex: challenge.accentIndex });
    };

    const handleNoAccentClick = () => {
        if (!gameStartedRef.current || pendingRef.current) return;

        const challenge = challenges?.[currentIndex];
        if (!challenge) return;

        if (challenge.accentIndex === -1) {
            setCorrectAnswers((prev) => prev + 1);
        } else {
            setIncorrectAnswers((prev) => [...prev, [challenge.displayed, challenge.original]]);
            setCorrectAnswers((prev) => Math.max(0, prev - 1));
        }

        pendingRef.current = true;
        setPendingResult({ clickedIndex: -2, correctIndex: challenge.accentIndex });
    };

    useEffect(() => {
        if (!pendingResult) return;
        const timer = setTimeout(() => {
            pendingRef.current = false;
            setPendingResult(null);
            setCurrentIndex((prev) => {
                const nextIndex = prev + 1;
                if (!challenges || nextIndex >= challenges.length) {
                    endGame();
                }
                return nextIndex;
            });
        }, 800);
        return () => clearTimeout(timer);
    }, [pendingResult]);

    useEffect(() => {
        if (gameLevel && !isLevelLoading) setShowButton(true);
    }, [gameLevel, isLevelLoading]);

    useEffect(() => {
        if (countdown <= 0 && gameStarted) endGame();
    }, [countdown, gameStarted]);

    // The feedback pause after an answer is outside the clock.
    usePausableCountdown(countdown, setCountdown, Boolean(pendingResult));

    const handleGameStartClick = async () => {
        setHasBeenPlayed(true);
        setShowButton(false);
        setIsLoadingWords(true);

        const scope = scopeRef.current;
        const loadId = ++loadIdRef.current;
        const isStale = () => scopeRef.current !== scope || loadIdRef.current !== loadId;
        const abandon = () => {
            if (loadIdRef.current !== loadId) return;
            setIsLoadingWords(false);
            setShowButton(true);
        };

        const fullWordSet = await getFullWordSet(locale, setError, setLoadingProgress);
        if (isStale()) return abandon();
        const levelOptions = LEVEL_FETCH_OPTIONS[gameLevel ?? 'beginner'];

        // No level: report it as the word service does for an invalid level and draw nothing.
        if (!gameLevel) setError(new Error('Invalid level specified'));
        const builtChallenges = gameLevel
            ? await drawUntil(
                  () =>
                      getSessionWords(
                          StorageService.WORDS_ACCENT,
                          30,
                          { locale, level: gameLevel, count: fetchConfig(StorageService.WORDS_ACCENT).count, ...levelOptions },
                          setError,
                      ),
                  (word) => buildChallenge(word, fullWordSet),
                  (items) =>
                      items.length >= CHALLENGE_COUNT &&
                      items.filter((c) => c.accentIndex !== -1).length >= Math.round(CHALLENGE_COUNT * ACCENTED_RATIO),
                  isStale,
              )
            : [];
        if (builtChallenges === null || isStale()) return abandon();

        const selected = selectChallenges(builtChallenges, CHALLENGE_COUNT);

        if (selected.length > 0) {
            setChallenges(selected);
            setCurrentIndex(0);
            setCorrectAnswers(0);
            setIncorrectAnswers([]);
            setPendingResult(null);
            pendingRef.current = false;
            setCountdown(GAME_TIME[gameLevel ?? ''] ?? GAME_TIME.intermediate);
            setGameStarted(true);
        } else {
            Logger.error('No eligible challenges found for accent fixer');
            setShowButton(true);
        }

        setIsLoadingWords(false);
    };

    return {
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
        isLoading: isLoadingWords,
        handleGameStartClick,
        handleVowelClick,
        handleNoAccentClick,
    };
};

export default useAccentFixer;
