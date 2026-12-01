'use client';

import React, { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { ContentRoutes } from '@config/translations/Content';
import { GamesRoutes } from '@config/translations/Games';
import { dbService } from '@services/DBService';
import { migrateWordsData } from '@services/WordsService';
import StorageService from '@store/StorageService';

interface WordsContextValue {
    /** True until the initial page data (level + word groups) is ready. Gates level switching. */
    generalLoading: boolean;
    setGeneralLoading: React.Dispatch<React.SetStateAction<boolean>>;
    isLoading: boolean;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
    loadingProgress: number;
    setLoadingProgress: React.Dispatch<React.SetStateAction<number>>;
    error: Error | null;
    setError: React.Dispatch<React.SetStateAction<Error | null>>;
    wordOfTheDay: string | null;
    setWordOfTheDay: React.Dispatch<React.SetStateAction<string | null>>;
    gameLevel: string | null;
    setGameLevel: React.Dispatch<React.SetStateAction<string | null>>;
    locale: string;
    setLocale: (newLocale: string) => void;
    currentRoutes: { [key: string]: string };
    /** True once the context has read from localStorage in the browser. */
    hydrated: boolean;
    /** True while another open tab on an older version holds the word database upgrade back. */
    dbBlocked: boolean;
}

const DEFAULT_LOCALE = 'es';

const WordsContext = createContext<WordsContextValue | undefined>(undefined);

interface WordsContextProviderProps {
    children: ReactNode;
    /** Locale inferred from the URL by the layout (e.g. "es" or "en"). */
    initialLocale?: string;
}

export const WordsContextProvider: React.FC<WordsContextProviderProps> = ({
    children,
    initialLocale = DEFAULT_LOCALE,
}) => {
    // All state starts with deterministic SSR-safe defaults so the server
    // and the first client render match. We hydrate from localStorage in
    // a single effect after mount.
    // Starts false so the banner/spinner are hidden on the very first paint
    // (and in the statically exported HTML); actual loads flip isLoading on.
    const [generalLoading, setGeneralLoading] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [error, setError] = useState<Error | null>(null);
    const [wordOfTheDay, setWordOfTheDay] = useState<string | null>(null);
    const [gameLevel, setGameLevel] = useState<string | null>(null);
    const [locale, setLocaleState] = useState<string>(initialLocale);
    const [hydrated, setHydrated] = useState(false);
    const [dbBlocked, setDbBlocked] = useState(false);

    // The word database waits while an older open tab holds its upgrade back; the page says so (and goes on by itself).
    useEffect(() => dbService.onBlockedChange(setDbBlocked), []);

    useEffect(() => {
        // Before anything reads the word caches: drop the ones left by the v1 word data.
        migrateWordsData();
        const storedLevel = StorageService.getItem<string>(StorageService.SELECTED_LEVEL);
        const storedLocale = StorageService.getItem<string>(StorageService.LOCALE);
        // Prefer the URL-derived locale; only fall back to storage if URL
        // didn't provide one (initialLocale stays default).
        const resolvedLocale =
            initialLocale === DEFAULT_LOCALE && storedLocale && storedLocale !== DEFAULT_LOCALE ? storedLocale : initialLocale;
        const storedDayWord = StorageService.getItem<string>(StorageService.scopedKey(StorageService.SELECTED_DAY_WORD, resolvedLocale));

        if (storedDayWord) setWordOfTheDay(storedDayWord);
        if (storedLevel) setGameLevel(storedLevel);
        if (resolvedLocale !== initialLocale) setLocaleState(resolvedLocale);
        setHydrated(true);
        // Pages without HomeContent (e.g. game pages) never run the initial
        // word-group check, so the general flag must clear here; on the home
        // page HomeContent immediately re-takes over via isLoading if a
        // reload is needed.
        setGeneralLoading(false);
    }, [initialLocale]);

    const setLocale = (newLocale: string) => {
        if (newLocale !== locale) {
            // clearStorage wipes everything except PERSISTENT_KEYS (WORD_CHAIN_BEST, WORDS_DATA_VERSION),
            // including LEVELS_POPULATED — correct, because the new locale has
            // different IndexedDB stores that need population.
            StorageService.clearStorage();
            StorageService.setItem(StorageService.LOCALE, newLocale);
            setLocaleState(newLocale);
            // The day word belongs to the old locale; useDailyWord loads the new one.
            setWordOfTheDay(null);
        }
    };

    const currentRoutes = { ...ContentRoutes[locale], ...GamesRoutes[locale] };

    const value: WordsContextValue = {
        generalLoading,
        setGeneralLoading,
        isLoading,
        setLoading: setIsLoading,
        loadingProgress,
        setLoadingProgress,
        error,
        setError,
        wordOfTheDay,
        setWordOfTheDay,
        gameLevel,
        setGameLevel,
        locale,
        setLocale,
        currentRoutes,
        hydrated,
        dbBlocked,
    };

    return <WordsContext.Provider value={value}>{children}</WordsContext.Provider>;
};

export const useWordsContext = (): WordsContextValue => {
    const context = useContext(WordsContext);
    if (!context) {
        throw new Error('useWordsContext must be used within a WordsContextProvider');
    }
    return context;
};
