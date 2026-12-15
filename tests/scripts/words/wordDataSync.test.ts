/**
 * @jest-environment node
 */
import fs from 'fs';
import path from 'path';
import LevelsConfig from '../../../config/LevelConfig';

// buildWordData.ts (yarn words:build) dedups and collator-sorts <level>_words.txt, writes v2
// chunks named <level>_<n>.json (n from 1, rows [word, freqRank, levels, …]) and records the row
// count and chunk count in config/LevelConfig.ts. The .txt itself is not kept in collator order,
// so the served words are compared with the sorted source, not with the raw file order.
const ROOT = path.join(__dirname, '../../..');
const LOCALES = ['es', 'en'] as const;
const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
const CHUNK_SIZE = 100000;
const LEVEL_BIT: Record<string, number> = { beginner: 1, intermediate: 2, advanced: 4 };
const COLLATORS: Record<string, Intl.Collator> = {
    es: new Intl.Collator('es-ES', { sensitivity: 'base' }),
    en: new Intl.Collator('en-GB', { sensitivity: 'base' }),
};

type Chunk = { version: number; fields: string[]; rows: (string | number | null)[][] };

const readSourceWords = (locale: string, level: string): string[] =>
    [...new Set(
        fs.readFileSync(path.join(ROOT, 'ops/scripts/words', locale, `${level}_words.txt`), 'utf-8')
            .split('\n').map((w) => w.trim()).filter(Boolean),
    )].sort(COLLATORS[locale].compare);

const levelFiles = (locale: string, level: string): string[] =>
    fs.readdirSync(path.join(ROOT, 'public/words', locale)).filter((name) => name.startsWith(`${level}_`));

const readChunks = (locale: string, files: string[]): Chunk[] =>
    files.map((name) => JSON.parse(fs.readFileSync(path.join(ROOT, 'public/words', locale, name), 'utf-8')) as Chunk);

describe.each(LOCALES)('word data sync (%s)', (locale) => {
    test.each(LEVELS)('%s: source list, served chunks and LevelConfig agree', (level) => {
        const config = LevelsConfig.find((c) => c.level === level)!;
        const files = levelFiles(locale, level);
        const expectedFiles = Array.from({ length: config.totalChunks[locale] }, (_, i) => `${level}_${i + 1}.json`);
        expect([...files].sort()).toEqual([...expectedFiles].sort());

        const chunks = readChunks(locale, expectedFiles);
        chunks.forEach((chunk) => expect(chunk.version).toBe(2));
        // Only the last chunk of a level may be partial.
        expect(chunks.map((chunk) => chunk.rows.length <= CHUNK_SIZE)).toEqual(chunks.map(() => true));
        expect(chunks.slice(0, -1).map((chunk) => chunk.rows.length)).toEqual(chunks.slice(0, -1).map(() => CHUNK_SIZE));
        const levelsField = chunks[0].fields.indexOf('levels');
        const rows = chunks.flatMap((chunk) => chunk.rows);
        const served = rows.map((row) => row[0] as string);
        const source = readSourceWords(locale, level);

        expect(served.length).toBe(source.length);
        const firstMismatch = source.findIndex((word, i) => word !== served[i]);
        expect(firstMismatch === -1 ? null : { index: firstMismatch, source: source[firstMismatch], served: served[firstMismatch] }).toBeNull();
        expect(rows.filter((row) => ((row[levelsField] as number) & LEVEL_BIT[level]) === 0).map((row) => row[0])).toEqual([]);
        expect(config.minimumPopulatedCount[locale]).toBe(source.length);
    });
});

// The client drops its stored word data when this stamp changes (WordsService.migrateWordsData), so any change to the
// served chunks must come with a new stamp: `yarn words:build` rewrites config/WordsDataVersion.ts.
test('config/WordsDataVersion.ts is the hash of the served chunks (run yarn words:build after changing them)', async () => {
    const { wordsDataVersion } = await import('../../../scripts/words/buildWordData');
    const { WORDS_DATA_VERSION } = await import('../../../config/WordsDataVersion');
    expect(await wordsDataVersion(ROOT)).toBe(WORDS_DATA_VERSION);
});

// `yarn words:build` writes on every definition entry the frequency band of its word (`wordLevel`), which the games
// filter on. A definitions rewrite (words:import-wiktionary, words:audit --fix, mergeDefinitions.ts) must be followed by it.
test.each(LOCALES)('every %s definition entry carries the frequency band of its word (run yarn words:build)', async (locale) => {
    const { loadFrequencyRanks } = await import('../../../scripts/words/wordAudit');
    const { computeLevel } = await import('../../../utils/WordRecord');
    const ranks = await loadFrequencyRanks(ROOT, locale);
    const dir = path.join(ROOT, 'public/definitions', locale);
    const wrong: string[] = [];
    let entries = 0;

    for (const name of fs.readdirSync(dir).filter((file) => file.endsWith('.json')).sort()) {
        const file: Record<string, { wordLevel?: string }> = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf-8'));
        for (const [word, entry] of Object.entries(file)) {
            entries++;
            const expected = computeLevel(ranks.get(word) ?? null, locale);
            if (entry.wordLevel !== expected) wrong.push(`${name} ${word}: ${entry.wordLevel ?? 'none'} (expected ${expected})`);
        }
    }

    expect(entries).toBeGreaterThan(0);
    expect({ count: wrong.length, first: wrong.slice(0, 5) }).toEqual({ count: 0, first: [] });
});

// The per-level letters definitionMaster and spellingBee disable are generated by `yarn words:build` from public/definitions.
test('config/LettersWithoutDefinitions.ts matches public/definitions (run yarn words:build)', async () => {
    const { computeLettersWithoutDefinitions, renderLettersWithoutDefinitions } = await import('../../../scripts/words/definitionLetters');
    const { readLetterDefinitions } = await import('../../../scripts/words/wordAudit');
    const { DEFINITION_LETTERS } = await import('../../../config/DefinitionConfig');
    const byLocale: Record<string, ReturnType<typeof computeLettersWithoutDefinitions>> = {};
    for (const locale of LOCALES) {
        const definitions: Parameters<typeof computeLettersWithoutDefinitions>[0] = {};
        for (const letter of DEFINITION_LETTERS) definitions[letter] = await readLetterDefinitions(ROOT, locale, letter);
        byLocale[locale] = computeLettersWithoutDefinitions(definitions);
    }

    const committed = fs.readFileSync(path.join(ROOT, 'config/LettersWithoutDefinitions.ts'), 'utf-8');

    expect(renderLettersWithoutDefinitions(byLocale)).toBe(committed);
});
