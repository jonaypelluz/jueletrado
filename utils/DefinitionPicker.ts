import { AccentedVowels } from '@config/AccentRules';
import { Definition, DefinitionWords, QuizDefinition, WordEntry } from '@models/types';
import { revealsWord } from '@utils/SpellingComparer';

/** Senses a level may draw from: sense 1 for beginner, 1–3 for intermediate, all otherwise; all when none qualify. */
export const eligibleDefinitionsForLevel = (definitions: Definition[], gameLevel: string | null): Definition[] => {
    let eligible: Definition[];
    if (gameLevel === 'beginner') {
        eligible = definitions.filter(d => Number(d.number) === 1);
    } else if (gameLevel === 'intermediate') {
        eligible = definitions.filter(d => Number(d.number) <= 3);
    } else {
        eligible = definitions;
    }
    return eligible.length === 0 ? definitions : eligible;
};

/**
 * The senses of `word` a level may draw from, minus those whose text contains the headword (`revealsWord`,
 * the spellingBee check), so a clue never gives the answer away. Empty when none is left: skip the word.
 */
export const clueDefinitionsForLevel = (word: string, definitions: Definition[], gameLevel: string | null): Definition[] =>
    eligibleDefinitionsForLevel(definitions, gameLevel).filter((d) => !revealsWord(d.definition, word));

export const getDefinitionForLevel = (definitions: Definition[], gameLevel: string | null): Definition => {
    const eligible = eligibleDefinitionsForLevel(definitions, gameLevel);
    return eligible[Math.floor(Math.random() * eligible.length)];
};

/** Abbreviations whose period never ends a sentence. */
const NON_TERMINAL_ABBREVIATIONS = new Set(['ej', 'etc', 'sr', 'sra', 'dr', 'st', 'mr', 'mrs', 'vs', 'cf', 'approx', 'esp', 'fig', 'aprox', 'pág', 'núm', 'subsp', 'ssp', 'var', 'usu', 'ex', 'eg', 'syn']);

/** Multi-letter units («quince cm. de altura»): their period ends a sentence only before an upper-case word or the end. */
const UNIT_ABBREVIATIONS = new Set(['cm', 'mm', 'km', 'kg', 'lbs']);

/** A first sentence with fewer letters than this takes the next one too («Hacer. Abrir un agujero»). */
const MIN_SENTENCE_LETTERS = 10;

/**
 * Whether the period at `index` ends a sentence. Not after a listed abbreviation, nor after a listed unit
 * unless the next word starts upper-case (or the text ends), nor after a one-letter
 * abbreviation («p. ej.», «a. C.»), except a unit symbol after a number («2.5 m. Other») when the next
 * word starts upper-case (or the text ends) and is not another one-letter abbreviation. Nor after an
 * upper-case abbreviation followed by another abbreviated word («EE. UU.»).
 */
const isSentenceEnd = (text: string, index: number): boolean => {
    const before = text.slice(0, index);
    const run = before.match(/\p{L}+$/u)?.[0] ?? '';
    if (NON_TERMINAL_ABBREVIATIONS.has(run.toLowerCase())) return false;
    const after = text.slice(index + 1);
    if (UNIT_ABBREVIATIONS.has(run.toLowerCase())) return /^\s*(\p{Lu}|$)/u.test(after);
    if (run.length >= 2 && run === run.toUpperCase() && /^\s+\p{Lu}+\./u.test(after)) return false;
    if (run.length !== 1) return true;
    const isUnitSymbol = /\d\s+$/.test(before.slice(0, -1));
    return isUnitSymbol && /^\s*(\p{Lu}|$)/u.test(after) && !/^\s*\p{L}\./u.test(after);
};

const letterCount = (text: string): number => text.match(/\p{L}/gu)?.length ?? 0;

/** First sentence of a sense (joined with the next ones while too short), capitalised, without its final period. */
export const formatDefinition = (definition: string): string => {
    const text = definition.trim();
    if (text === '') return '';

    const pieces: string[] = [];
    let start = 0;
    for (const match of text.matchAll(/\.(?=\s|$)/g)) {
        if (!isSentenceEnd(text, match.index)) continue;
        pieces.push(text.slice(start, match.index));
        start = match.index + 1;
    }
    pieces.push(text.slice(start));
    const sentences = pieces.map((piece) => piece.trim()).filter((piece) => piece !== '');

    let first = sentences[0] ?? '';
    for (let i = 1; letterCount(first) < MIN_SENTENCE_LETTERS && i < sentences.length; i++) {
        first += '. ' + sentences[i];
    }
    first = first.replace(/\s*\.+$/, '');
    return first.charAt(0).toUpperCase() + first.slice(1);
};

/** Comparison key of a sense: its visible text, case-insensitive. */
export const definitionKey = (text: string): string => formatDefinition(text).trim().toLowerCase();

/**
 * One quiz question: the level sense of `selectedWord` plus up to `maxOptions - 1` distractors, each a level
 * sense of another word whose visible text repeats no option already picked (a word with none left is skipped).
 */
export const buildQuizOptions = (
    words: DefinitionWords,
    selectedWord: string,
    gameLevel: string | null,
    maxOptions: number,
): QuizDefinition[] => {
    const correct = getDefinitionForLevel(words[selectedWord], gameLevel);
    const options: QuizDefinition[] = [{ isCorrect: true, definition: correct.definition, word: selectedWord }];
    const picked = new Set([definitionKey(correct.definition)]);

    const shuffledKeys = Object.keys(words).sort(() => Math.random() - 0.5);
    for (const key of shuffledKeys) {
        if (options.length >= maxOptions) break;
        if (key === selectedWord) continue;
        const candidates = eligibleDefinitionsForLevel(words[key], gameLevel).filter((d) => !picked.has(definitionKey(d.definition)));
        if (candidates.length === 0) continue;
        const distractor = candidates[Math.floor(Math.random() * candidates.length)];
        options.push({ isCorrect: false, definition: distractor.definition, word: key });
        picked.add(definitionKey(distractor.definition));
    }

    options.sort(() => Math.random() - 0.5);
    return options;
};

const SPANISH_INFINITIVE = /(ar|er|ir|ír)$/;

/** es: the single infinitive, else the shortest, then masculine (-o), then alphabetical first. */
const pickRepresentative = (words: string[], locale: string): string => {
    const isSpanish = locale === 'es';
    let pool = words;
    if (isSpanish) {
        const infinitives = pool.filter((word) => SPANISH_INFINITIVE.test(word));
        if (infinitives.length === 1) return infinitives[0];
        if (infinitives.length > 1) pool = infinitives;
    }
    const length = (word: string) => Array.from(word).length;
    const shortest = Math.min(...pool.map(length));
    pool = pool.filter((word) => length(word) === shortest);
    if (isSpanish) {
        const masculine = pool.filter((word) => word.endsWith('o'));
        if (masculine.length > 0) pool = masculine;
    }
    return [...pool].sort((a, b) => a.localeCompare(b))[0];
};

/**
 * Keeps one word per group sharing the same first sense (an inflected form and its lemma: «abrió» and «abrir»),
 * so a game never asks a form whose clue is its lemma's. Kept words stay in input order.
 */
export const collapseSharedSenses = <T extends { definitions: Definition[] }>(
    words: Record<string, T>,
    locale: string,
): Record<string, T> => {
    const groups = new Map<string, string[]>();
    for (const [word, entry] of Object.entries(words)) {
        const firstSense = entry.definitions[0];
        if (!firstSense) continue;
        const key = definitionKey(firstSense.definition);
        if (key === '') continue;
        groups.set(key, [...(groups.get(key) ?? []), word]);
    }
    const grouped = new Set([...groups.values()].flat());
    const kept = new Set([...groups.values()].map((group) => pickRepresentative(group, locale)));

    return Object.fromEntries(Object.entries(words).filter(([word]) => !grouped.has(word) || kept.has(word)));
};

/** The crossword grid key of a word: its accented vowels stripped. */
export const crosswordKey = (word: string): string =>
    word
        .split('')
        .map((char) => AccentedVowels[char] || char)
        .join('');

/**
 * Clue senses by crossword key; words that strip to the same key («papá», «papa») keep all their senses,
 * minus those that contain the key the player sees («vídeo»: «video (‖ aparato).» under VIDEO).
 * `wiktionaryWords` holds every key with at least one Wiktionary entry.
 */
export const mergeCrosswordClues = (
    entries: Record<string, WordEntry>,
    gameLevel: string | null,
): { definitions: DefinitionWords; wiktionaryWords: Set<string> } => {
    const definitions: DefinitionWords = {};
    const wiktionaryWords = new Set<string>();
    for (const [word, entry] of Object.entries(entries)) {
        const key = crosswordKey(word);
        const clues = clueDefinitionsForLevel(word, entry.definitions, gameLevel).filter((d) => !revealsWord(d.definition, key));
        if (clues.length === 0) continue;
        definitions[key] = Object.hasOwn(definitions, key) ? [...definitions[key], ...clues] : clues;
        if (entry.source === 'wiktionary') wiktionaryWords.add(key);
    }
    return { definitions, wiktionaryWords };
};
