/**
 * @jest-environment node
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { buildLocale, runCli } from '../../../scripts/words/buildWordData';
import { WORD_FLAGS, computeLevel } from '../../../utils/WordRecord';
import { loadFrequencyRanks } from '../../../scripts/words/wordAudit';

// Fixture tree: the audit fixture lists + definitions, plus wordfreq_<locale>.txt ranking
// casa (1), mesa (2), acción (3). mesa is only in the advanced list, so its rank makes it a
// beginner word (an override); every unranked word (madrid is in the beginner and advanced lists)
// is served only in advanced, so the es intermediate level is empty. The list's acción is NFD (an
// audit W1 case), so it does not match the ranked NFC acción and is unranked.
const ES_RANKED = ['casa', 'mesa'];
const FIXTURE_ROOT = path.join(__dirname, '../../fixtures/words');
const LEVEL_CONFIG = path.join(__dirname, '../../../config/LevelConfig.ts');
const FIELDS = ['word', 'freqRank', 'levels', 'flags', 'syllables', 'stressedSyllable', 'pos', 'senseCount', 'source'];
const ES_COLLATOR = new Intl.Collator('es-ES', { sensitivity: 'base' });
const EN_COLLATOR = new Intl.Collator('en-GB', { sensitivity: 'base' });

type Chunk = { version: number; locale: string; level: string; fields: string[]; rows: (string | number | null)[][] };

let root: string;

const wordsDir = (locale: string) => path.join(root, 'public/words', locale);
const readChunk = (locale: string, name: string): Chunk => JSON.parse(fs.readFileSync(path.join(wordsDir(locale), name), 'utf-8'));
const sourceList = (level: string, locale = 'es'): string[] =>
    fs.readFileSync(path.join(root, 'ops/scripts/words', locale, `${level}_words.txt`), 'utf-8').split('\n').map((w) => w.trim()).filter(Boolean);
const levelConfig = () => fs.readFileSync(path.join(root, 'config/LevelConfig.ts'), 'utf-8');
/** `<field>: { en: N, es: M }` of one level block in LevelConfig.ts. */
const configValue = (level: string, field: string, locale: string): number => {
    const block = levelConfig().split(`level: '${level}'`)[1];
    return Number(new RegExp(`${field}: \\{[^}]*?${locale}: (\\d+)`).exec(block)![1]);
};
const wordListFile = (name: string) => path.join(root, 'ops/scripts/words', name);
const readWordList = (name: string): string[] =>
    fs.readFileSync(wordListFile(name), 'utf-8').split('\n').map((w) => w.trim()).filter((w) => w && !w.startsWith('#'));
/** What `words:audit --fix` does before a build: drop the offensive and html_xml words from the level lists. */
const dropBlocklistedWords = (locale: string) => {
    const blocked = new Set(['offensive', 'html_xml_blocklist'].flatMap((name) => readWordList(`${name}_${locale}.txt`)).concat(readWordList('html_xml_blocklist.txt')));
    readWordList(`allowlist_${locale}.txt`).forEach((word) => blocked.delete(word));
    for (const level of ['beginner', 'intermediate', 'advanced']) {
        const file = path.join(root, 'ops/scripts/words', locale, `${level}_words.txt`);
        fs.writeFileSync(file, sourceList(level, locale).filter((word) => !blocked.has(word)).join('\n') + '\n');
    }
};
const definitionsDir = (locale: string) => path.join(root, 'public/definitions', locale);
type DefinitionEntry = { wordLevel?: string; [field: string]: unknown };
/** Every definition file of the locale (main and advanced), parsed. */
const readDefinitionFiles = (locale: string): Record<string, Record<string, DefinitionEntry>> =>
    Object.fromEntries(
        fs.readdirSync(definitionsDir(locale)).sort().map((name) => [name, JSON.parse(fs.readFileSync(path.join(definitionsDir(locale), name), 'utf-8'))]),
    );
const snapshotDir = (dir: string): Record<string, string> =>
    Object.fromEntries(fs.readdirSync(dir).sort().map((name) => [name, fs.readFileSync(path.join(dir, name), 'utf-8')]));

beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'words-build-'));
    fs.cpSync(FIXTURE_ROOT, root, { recursive: true });
    fs.mkdirSync(path.join(root, 'config'), { recursive: true });
    fs.copyFileSync(LEVEL_CONFIG, path.join(root, 'config/LevelConfig.ts'));
    fs.mkdirSync(wordsDir('es'), { recursive: true });
    fs.mkdirSync(wordsDir('en'), { recursive: true });
    dropBlocklistedWords('es');
    dropBlocklistedWords('en');
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(root, { recursive: true, force: true });
});

describe('buildLocale', () => {
    test('writes one v2 chunk per served level, rows in collator order', async () => {
        await buildLocale(root, 'es');

        expect(fs.readdirSync(wordsDir('es')).sort()).toEqual(['advanced_1.json', 'beginner_1.json']);
        const advanced = readChunk('es', 'advanced_1.json');
        expect(advanced).toEqual(expect.objectContaining({ version: 2, locale: 'es', level: 'advanced', fields: FIELDS }));
        const unranked = new Set(['beginner', 'intermediate', 'advanced'].flatMap((level) => sourceList(level)).filter((word) => !ES_RANKED.includes(word)));
        expect(advanced.rows.map((row) => row[0])).toEqual([...unranked].sort(ES_COLLATOR.compare));
    });

    test('a ranked word whose list disagrees is reported and served only in its frequency band', async () => {
        const report = await buildLocale(root, 'es');

        expect(report.overrides).toEqual([{ word: 'mesa', lists: ['advanced'], level: 'beginner' }]);
        expect(readChunk('es', 'beginner_1.json').rows.map((row) => row[0])).toEqual(ES_RANKED);
        expect(readChunk('es', 'advanced_1.json').rows.map((row) => row[0])).not.toContain('mesa');
    });

    test('an unranked word in several lists is served only in advanced', async () => {
        await buildLocale(root, 'es');

        expect(readChunk('es', 'beginner_1.json').rows.map((row) => row[0])).not.toContain('madrid');
        const madrid = readChunk('es', 'advanced_1.json').rows.find((row) => row[0] === 'madrid');
        expect(madrid?.[FIELDS.indexOf('levels')]).toBe(4);
    });

    test('reads the senses of an accented word from its base-letter definition file', async () => {
        await buildLocale(root, 'es');

        const árbol = readChunk('es', 'advanced_1.json').rows.find((row) => row[0] === 'árbol')!;
        expect(árbol[FIELDS.indexOf('senseCount')]).toBe(1);
        expect(árbol[FIELDS.indexOf('source')]).toBe('rae');
    });

    // mesa is a beginner word: its Wiktionary entry counts only when the games serve it at beginner.
    test.each([
        ['beginner', { source: 'wiktionary', senseCount: 1 }],
        // pos null, senseCount 0 and source null are trailing fields, trimmed from the row.
        ['advanced', { source: null, senseCount: null, pos: null }],
    ])('a Wiktionary entry at level %s gives the beginner row %o', async (level, expected) => {
        const file = path.join(root, 'public/definitions/es/m_definitions.json');
        const m = JSON.parse(fs.readFileSync(file, 'utf-8'));
        m.mesa.source = 'wiktionary';
        m.mesa.level = level;
        fs.writeFileSync(file, JSON.stringify(m, null, 4));

        await buildLocale(root, 'es');

        const mesa = readChunk('es', 'beginner_1.json').rows.find((row) => row[0] === 'mesa')!;
        const fields = Object.fromEntries(Object.keys(expected).map((field) => [field, mesa[FIELDS.indexOf(field)] ?? null]));
        expect(fields).toEqual(expected);
    });

    test('`constructor` in a list is served with no senses and no pos (no Object.prototype lookup)', async () => {
        fs.appendFileSync(path.join(root, 'ops/scripts/words/es/advanced_words.txt'), 'constructor\n');

        await buildLocale(root, 'es');

        const row = readChunk('es', 'advanced_1.json').rows.find((r) => r[0] === 'constructor')!;
        expect(row[FIELDS.indexOf('senseCount')] ?? 0).toBe(0);
        expect(row[FIELDS.indexOf('pos')] ?? null).toBeNull();
    });

    test('en rows follow en-GB order, take their rank from wordfreq_en.txt and have no source', async () => {
        await buildLocale(root, 'en');

        const rows = readChunk('en', 'beginner_1.json').rows;
        const ranked = ['cat', 'version', 'cats', 'abacist', 'angle', 'lincoln'];
        expect(rows.map((row) => row[0])).toEqual(sourceList('beginner', 'en').filter((word) => ranked.includes(word)).sort(EN_COLLATOR.compare));
        expect(rows.find((row) => row[0] === 'cat')?.[FIELDS.indexOf('freqRank')]).toBe(1);
        expect(rows.map((row) => row[FIELDS.indexOf('source')] ?? null)).toEqual(rows.map(() => null));
    });

    test('reports a definition key that is in no list and does not serve it', async () => {
        const report = await buildLocale(root, 'es');

        expect(report.orphanDefinitions).toEqual(['perro']);
        const served = fs.readdirSync(wordsDir('es')).flatMap((name) => readChunk('es', name).rows.map((row) => row[0]));
        expect(served).not.toContain('perro');
    });

    test('deletes stale legacy and orphan chunk files', async () => {
        fs.writeFileSync(path.join(wordsDir('es'), 'beginner_words_from_1_to_100000.json'), '[]');
        fs.writeFileSync(path.join(wordsDir('es'), 'advanced_9.json'), '{}');

        await buildLocale(root, 'es');

        expect(fs.readdirSync(wordsDir('es')).sort()).toEqual(['advanced_1.json', 'beginner_1.json']);
    });

    test('a word of proper_nouns_<locale>.txt is served with the isProperNoun bit, other words without it', async () => {
        await buildLocale(root, 'es');

        const IS_PROPER_NOUN = 1 << WORD_FLAGS.indexOf('isProperNoun');
        const flagsOf = (word: string, file: string) => (readChunk('es', file).rows.find((row) => row[0] === word)?.[FIELDS.indexOf('flags')] ?? 0) as number;
        expect(flagsOf('madrid', 'advanced_1.json') & IS_PROPER_NOUN).toBe(IS_PROPER_NOUN);
        expect(flagsOf('casa', 'beginner_1.json') & IS_PROPER_NOUN).toBe(0);
    });

    test.each([
        ['offensive_es.txt', 'insultoprueba'],
        ['html_xml_blocklist_es.txt', 'span'],
    ])('a level list holding a word of %s fails before any chunk is written', async (_list, word) => {
        fs.appendFileSync(path.join(root, 'ops/scripts/words/es/intermediate_words.txt'), `${word}\n`);

        await expect(buildLocale(root, 'es')).rejects.toThrow(new RegExp(`blocklisted words.*${word} \\(intermediate\\)`));
        expect(fs.readdirSync(wordsDir('es'))).toEqual([]);
    });

    test('an allowlisted word of a blocklist does not fail the build', async () => {
        fs.appendFileSync(path.join(root, 'ops/scripts/words/es/intermediate_words.txt'), 'span\n');
        fs.appendFileSync(path.join(root, 'ops/scripts/words/allowlist_es.txt'), 'span\n');

        await expect(buildLocale(root, 'es')).resolves.toEqual(expect.objectContaining({ locale: 'es' }));
    });

    test('writes on every definition entry the frequency band of its word and changes nothing else', async () => {
        // An advanced-only Wiktionary entry lives in the letter's advanced file and must stay there.
        const xilema = { level: 'advanced', source: 'wiktionary', definitions: [{ number: 1, type: 'nombre', definition: 'Tejido leñoso de las plantas' }] };
        fs.writeFileSync(path.join(definitionsDir('es'), 'x_definitions_advanced.json'), JSON.stringify({ xilema }, null, 4) + '\n');
        const before = readDefinitionFiles('es');
        const ranks = await loadFrequencyRanks(root, 'es');

        await buildLocale(root, 'es');

        const after = readDefinitionFiles('es');
        const levels = Object.values(after).flatMap((file) => Object.entries(file).map(([word, entry]) => [word, entry.wordLevel]));
        expect(levels).toEqual(levels.map(([word]) => [word, computeLevel(ranks.get(word as string) ?? null, 'es')]));
        expect(levels.map(([, level]) => level)).toEqual(expect.arrayContaining(['beginner', 'advanced']));
        const withoutBand = Object.fromEntries(
            Object.entries(after).map(([name, file]) => [name, Object.fromEntries(Object.entries(file).map(([word, { wordLevel: _, ...entry }]) => [word, entry]))]),
        );
        expect(withoutBand).toEqual(before);
        expect(after['x_definitions_advanced.json'].xilema).toEqual({ ...xilema, wordLevel: 'advanced' });
        expect(after['x_definitions.json']).not.toHaveProperty('xilema');
    });

    test('a rebuild is byte-identical', async () => {
        await buildLocale(root, 'es');
        const first = { words: snapshotDir(wordsDir('es')), definitions: snapshotDir(definitionsDir('es')), config: levelConfig() };

        await buildLocale(root, 'es');

        expect({ words: snapshotDir(wordsDir('es')), definitions: snapshotDir(definitionsDir('es')), config: levelConfig() }).toEqual(first);
    });
});

describe('runCli', () => {
    test('--locale es rewrites the es LevelConfig counts from the chunks and leaves en untouched', async () => {
        const enBefore = ['beginner', 'intermediate', 'advanced'].flatMap((level) =>
            ['minimumPopulatedCount', 'totalChunks'].map((field) => configValue(level, field, 'en')),
        );

        await expect(runCli(['--locale', 'es', '--root', root])).resolves.toBe(0);

        // minimumPopulatedCount = rows served for the level (what the IndexedDB levels index counts).
        expect(configValue('beginner', 'minimumPopulatedCount', 'es')).toBe(readChunk('es', 'beginner_1.json').rows.length);
        expect(configValue('intermediate', 'minimumPopulatedCount', 'es')).toBe(0);
        expect(configValue('intermediate', 'totalChunks', 'es')).toBe(0);
        expect(configValue('advanced', 'minimumPopulatedCount', 'es')).toBe(readChunk('es', 'advanced_1.json').rows.length);
        expect(configValue('advanced', 'totalChunks', 'es')).toBe(1);
        expect(
            ['beginner', 'intermediate', 'advanced'].flatMap((level) =>
                ['minimumPopulatedCount', 'totalChunks'].map((field) => configValue(level, field, 'en')),
            ),
        ).toEqual(enBefore);
        expect(fs.readdirSync(wordsDir('en'))).toEqual([]);
    });

    test('exits 2 on an unknown flag', async () => {
        await expect(runCli(['--bogus'])).resolves.toBe(2);
    });

    test('exits 1 when a source list is missing', async () => {
        fs.rmSync(path.join(root, 'ops/scripts/words/es/beginner_words.txt'));

        await expect(runCli(['--locale', 'es', '--root', root])).resolves.toBe(1);
    });

    test('exits 1 when a level list holds an offensive word', async () => {
        fs.appendFileSync(path.join(root, 'ops/scripts/words/es/beginner_words.txt'), 'insultoprueba\n');

        await expect(runCli(['--locale', 'es', '--root', root])).resolves.toBe(1);
        expect(fs.readdirSync(wordsDir('es'))).toEqual([]);
    });

    test('exits 1 when the frequency file is missing', async () => {
        fs.rmSync(path.join(root, 'ops/scripts/frequency/wordfreq_es.txt'));

        await expect(runCli(['--locale', 'es', '--root', root])).resolves.toBe(1);
    });
});
