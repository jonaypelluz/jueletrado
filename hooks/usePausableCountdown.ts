import { Dispatch, SetStateAction, useEffect, useRef } from 'react';

const TICK_MS = 1000;

/**
 * Takes one second off `countdown` every second while it is above 0 and not `paused`. A pause keeps the
 * part of the second already used, so it neither consumes time nor gives it back.
 */
export const usePausableCountdown = (
    countdown: number,
    setCountdown: Dispatch<SetStateAction<number>>,
    paused: boolean,
) => {
    const remainingRef = useRef(TICK_MS);

    useEffect(() => {
        if (countdown <= 0) {
            remainingRef.current = TICK_MS;
            return;
        }
        if (paused) return;
        const delay = remainingRef.current;
        const startedAt = Date.now();
        let fired = false;
        const timer = setTimeout(() => {
            fired = true;
            remainingRef.current = TICK_MS;
            setCountdown((prev) => prev - 1);
        }, delay);
        return () => {
            clearTimeout(timer);
            if (!fired) remainingRef.current = Math.max(0, delay - (Date.now() - startedAt));
        };
    }, [countdown, paused, setCountdown]);
};
