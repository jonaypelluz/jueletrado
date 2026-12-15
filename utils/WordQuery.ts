import { Level, WordFilter, WordFlagName, WordRecord } from '../models/types';
import { LEVEL_ORDER } from './WordRecord';

/**
 * level: a Wiktionary entry above this level is dropped (cumulative), and an entry whose word sits in another
 * frequency band (`wordLevel`, written by `words:build`) is dropped; an entry without `wordLevel` and an unknown
 * level are unaffected.
 */
export type DefinitionFileFilter = { minSenses?: number; minLen?: number; level?: string };

/**
 * True when the record passes every option of the filter: level is pool membership (record.levels),
 * minLen/maxLen are inclusive with no implicit minimum, exclude rejects set flags, minSyllables needs
 * a known syllable count.
 */
export const matchesQuery = (record: WordRecord, { level, minLen, maxLen, exclude, minSyllables }: WordFilter): boolean => {
    if (level !== undefined && !record.levels.includes(level as Level)) return false;
    if (minLen !== undefined && record.length < minLen) return false;
    if (maxLen !== undefined && record.length > maxLen) return false;
    if (exclude && (Object.keys(exclude) as WordFlagName[]).some((name) => exclude[name] && record[name] === 1)) return false;
    if (minSyllables !== undefined && (record.syllables === null || record.syllables < minSyllables)) return false;
    return true;
};

/** True when a Wiktionary entry sits above the game level; an RAE entry or an unknown level never is. */
const isAboveLevel = (entry: { level?: string; source?: string }, level: string | undefined): boolean => {
    const max = LEVEL_ORDER.indexOf(level as Level);
    return max !== -1 && entry.source === 'wiktionary' && LEVEL_ORDER.indexOf((entry.level ?? 'advanced') as Level) > max;
};

/**
 * True when the entry's band is not a known game level; an entry without `wordLevel` never is. The band is the
 * word's frequency band, raised for a Wiktionary entry to its own level (an advanced-only entry plays at advanced).
 */
const isOutsideBand = (
    entry: { wordLevel?: string; level?: string; source?: string },
    level: string | undefined,
): boolean => {
    if (!LEVEL_ORDER.includes(level as Level) || entry.wordLevel === undefined) return false;
    const wordBand = LEVEL_ORDER.indexOf(entry.wordLevel as Level);
    const band = entry.source === 'wiktionary'
        ? Math.max(wordBand, LEVEL_ORDER.indexOf((entry.level ?? 'advanced') as Level))
        : wordBand;
    return band !== LEVEL_ORDER.indexOf(level as Level);
};

/** True when a word of wordLevel is served at the game level or below it (cumulative); an unknown level serves every word. */
export const isWithinLevel = (wordLevel: Level, level: string | null): boolean => {
    const max = LEVEL_ORDER.indexOf(level as Level);
    return max === -1 || LEVEL_ORDER.indexOf(wordLevel) <= max;
};

/**
 * Entries of a definition file with at least minSenses senses and minLen characters (not UTF-16 units), within
 * level: no Wiktionary entry above it, and only entries of that band (see isOutsideBand).
 */
export const filterDefinitions = <T extends { definitions: unknown[]; level?: string; source?: string; wordLevel?: string }>(
    file: Record<string, T>,
    { minSenses, minLen, level }: DefinitionFileFilter,
): Record<string, T> => {
    if (minSenses === undefined && minLen === undefined && level === undefined) return file;
    return Object.fromEntries(
        Object.entries(file).filter(
            ([word, entry]) =>
                (minSenses === undefined || entry.definitions.length >= minSenses) &&
                (minLen === undefined || Array.from(word).length >= minLen) &&
                !isAboveLevel(entry, level) &&
                !isOutsideBand(entry, level),
        ),
    );
};
