import StorageService, { StorageKey } from '@store/StorageService';
import { WordFilter } from '@models/types';
import { LEVEL_FETCH_OPTIONS as ACCENT_OPTIONS } from '@games/accentFixer/config';
import { LEVEL_FETCH_OPTIONS as MATCHER_OPTIONS } from '@games/letterMatcher/config';
import { SYLLABLE_WINDOW } from '@games/syllableSplitter/config';
import { WORD_LENGTH_BY_LEVEL } from '@games/wordFinder/config';

const MIN_LEN_4_BY_LEVEL: Record<string, WordFilter> = {
    beginner: { minLen: 4 },
    intermediate: { minLen: 4 },
    advanced: { minLen: 4 },
};

/** Per-game word groups prefetched for a level: how many words and which query (length window) per level. */
export const WORD_GROUP_FETCH_CONFIG: {
    key: StorageKey;
    count: number;
    query: Record<string, WordFilter>;
}[] = [
    // WORDS_DAILY: query of the word of the day (one beginner word, 24h TTL); not prefetched.
    { key: StorageService.WORDS_DAILY, count: 7, query: MIN_LEN_4_BY_LEVEL },
    // WORDS_FINDER: persistent queue, 10 words/session × 6 sessions before refetch.
    { key: StorageService.WORDS_FINDER, count: 60, query: WORD_LENGTH_BY_LEVEL },
    // WORDS_TOWER: persistent queue, 15 words/session × 8 sessions before refetch.
    { key: StorageService.WORDS_TOWER, count: 120, query: MIN_LEN_4_BY_LEVEL },
    // WORDS_RAIN: persistent queue of 150 words, drawn 50 per game.
    // Oversized — some words lose all invalid variants after dictionary validation.
    { key: StorageService.WORDS_RAIN, count: 150, query: MIN_LEN_4_BY_LEVEL },
    // WORDS_ACCENT: persistent queue, oversized since many words are rejected
    // by the accent-eligibility filter in accentFixer.
    { key: StorageService.WORDS_ACCENT, count: 80, query: ACCENT_OPTIONS },
    // WORDS_MATCHER: persistent queue, oversized since many words match no
    // confusion rule and are rejected by the letterMatcher challenge builder.
    { key: StorageService.WORDS_MATCHER, count: 80, query: MATCHER_OPTIONS },
    // WORDS_SYLLABLE: persistent queue, 10 words/session drawn from 20, ~3 sessions before refetch.
    { key: StorageService.WORDS_SYLLABLE, count: 60, query: SYLLABLE_WINDOW },
];

/** The per-game pools prefetched on level load (every group except WORDS_DAILY, which no game reads). */
export const WORD_GROUP_KEYS = [
    StorageService.WORDS_FINDER,
    StorageService.WORDS_TOWER,
    StorageService.WORDS_RAIN,
    StorageService.WORDS_ACCENT,
    StorageService.WORDS_MATCHER,
    StorageService.WORDS_SYLLABLE,
] as const;

/** The prefetch group of a key; throws when the key has no WORD_GROUP_FETCH_CONFIG entry. */
export const fetchConfig = (key: StorageKey) => {
    const config = WORD_GROUP_FETCH_CONFIG.find((group) => group.key === key);
    if (!config) throw new Error(`No WORD_GROUP_FETCH_CONFIG entry for ${key}`);
    return config;
};
