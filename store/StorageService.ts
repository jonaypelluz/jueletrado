import Logger from '@services/Logger';

export type StorageKey =
    | 'SELECTED_DAY_WORD'
    | 'SELECTED_LEVEL'
    | 'WORDS_DAILY'
    | 'WORDS_RAIN'
    | 'WORDS_FINDER'
    | 'WORDS_TOWER'
    | 'WORDS_ACCENT'
    | 'WORDS_MATCHER'
    | 'WORDS_SYLLABLE'
    | 'LOCALE'
    | 'LEVELS_POPULATED'
    | 'WORD_CHAIN_BEST'
    | 'WORDS_DATA_VERSION';

/** A key scoped by locale and/or level: `<BASE>:<part>[:<part>]` (e.g. `WORDS_FINDER:en:beginner`). */
export type ScopedStorageKey = `${StorageKey}:${string}`;

type StoredItem<T> = {
    value: T;
    timestamp: number;
    expireIn?: number;
};

/** Keys that survive clearStorage (e.g. on locale switch). */
const PERSISTENT_KEYS: StorageKey[] = ['WORD_CHAIN_BEST', 'WORDS_DATA_VERSION'];

const isBrowser = (): boolean => typeof window !== 'undefined';

const StorageService = {
    SELECTED_DAY_WORD: 'SELECTED_DAY_WORD' as const,
    SELECTED_LEVEL: 'SELECTED_LEVEL' as const,
    /** Config key of the word-of-the-day query (WORD_GROUP_FETCH_CONFIG); no longer a stored pool, only its legacy global key is cleared. */
    WORDS_DAILY: 'WORDS_DAILY' as const,
    /** Persistent queue for wordsRain (drawn 50 per game, background-refetched when low). */
    WORDS_RAIN: 'WORDS_RAIN' as const,
    /** Persistent queue for wordFinder (drawn N per session, background-refetched when low). */
    WORDS_FINDER: 'WORDS_FINDER' as const,
    /** Persistent queue for spellTower (drawn N per session, background-refetched when low). */
    WORDS_TOWER: 'WORDS_TOWER' as const,
    /** Persistent queue for accentFixer (drawn N per session, background-refetched when low). */
    WORDS_ACCENT: 'WORDS_ACCENT' as const,
    /** Persistent queue for letterMatcher (drawn N per session, background-refetched when low). */
    WORDS_MATCHER: 'WORDS_MATCHER' as const,
    /** Persistent queue for syllableSplitter (drawn N per session, background-refetched when low). */
    WORDS_SYLLABLE: 'WORDS_SYLLABLE' as const,
    LOCALE: 'LOCALE' as const,
    /** Tracks which level+locale combinations are already populated in IndexedDB. */
    LEVELS_POPULATED: 'LEVELS_POPULATED' as const,
    /** Best wordChain score per locale and level ({ es: { beginner: 12 } }). Survives cache clears and clearStorage. */
    WORD_CHAIN_BEST: 'WORD_CHAIN_BEST' as const,
    /** Layout version of the word data the stored caches belong to (2 = v2 chunks). Survives clearStorage. */
    WORDS_DATA_VERSION: 'WORDS_DATA_VERSION' as const,

    setItem<T>(key: StorageKey | ScopedStorageKey, value: T, expireIn?: number): void {
        if (!isBrowser()) return;
        Logger.log(`Setting localStorage key: ${key}`, value);
        try {
            const item: StoredItem<T> = {
                value,
                timestamp: new Date().getTime(),
                expireIn,
            };
            const serializedValue = JSON.stringify(item);
            localStorage.setItem(key, serializedValue);
        } catch (error) {
            Logger.error('Error storing data:', error);
        }
    },

    getItem<T = unknown>(key: StorageKey | ScopedStorageKey): T | null {
        if (!isBrowser()) return null;
        Logger.info('Getting from localStorage the key:', key);
        try {
            const serializedItem = localStorage.getItem(key);
            if (!serializedItem) return null;

            const { value, timestamp, expireIn } = JSON.parse(serializedItem) as StoredItem<T>;
            const now = new Date().getTime();

            if (expireIn && now - timestamp > expireIn) {
                this.removeItem(key);
                return null;
            }

            return value;
        } catch (error) {
            Logger.error('Error retrieving data:', error);
            return null;
        }
    },

    removeItem(key: StorageKey | ScopedStorageKey): void {
        if (!isBrowser()) return;
        Logger.info('Removing localStorage key:', key);
        try {
            localStorage.removeItem(key);
        } catch (error) {
            Logger.error('Error removing data:', error);
        }
    },

    /** The key of `key` for the given scope parts, e.g. scopedKey('WORDS_FINDER', 'en', 'beginner'). */
    scopedKey(key: StorageKey, ...parts: string[]): ScopedStorageKey {
        return `${key}:${parts.join(':')}`;
    },

    /** Removes `key` and every key scoped under it (`<key>:…`). */
    removeScoped(key: StorageKey): void {
        if (!isBrowser()) return;
        Logger.info('Removing localStorage key and its scoped keys:', key);
        try {
            for (const stored of Object.keys(localStorage)) {
                if (stored === key || stored.startsWith(`${key}:`)) localStorage.removeItem(stored);
            }
        } catch (error) {
            Logger.error('Error removing data:', error);
        }
    },

    clearStorage(): void {
        if (!isBrowser()) return;
        Logger.info('Clearing localStorage');
        try {
            const kept = PERSISTENT_KEYS.map((key) => [key, localStorage.getItem(key)] as const);
            localStorage.clear();
            for (const [key, raw] of kept) {
                if (raw !== null) localStorage.setItem(key, raw);
            }
        } catch (error) {
            Logger.error('Error clearing storage:', error);
        }
    },
};

export default StorageService;
