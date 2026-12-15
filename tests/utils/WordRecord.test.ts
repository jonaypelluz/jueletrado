import { WordChunk, WordRecord } from '@models/types';
import { syllabify } from '@utils/SyllableSplitter';
import {
    computeLevel,
    deriveWordRecord,
    encodeRow,
    hydrateChunk,
    hydrateRow,
    stressedSyllableIndex,
} from '@utils/WordRecord';

// Field order of a v2 chunk row (the served data contract).
const CHUNK_FIELDS = ['word', 'freqRank', 'levels', 'flags', 'syllables', 'stressedSyllable', 'pos', 'senseCount', 'source'];

type Case = {
    label?: string;
    input: { word: string; locale: string; freqRank: number | null; senses?: { type: string }[] };
    // isPlural / isVerbForm are approximate heuristics: asserted in their own cases below.
    expected: Omit<WordRecord, 'isPlural' | 'isVerbForm'>;
};

const sustantivo = (count: number) => Array.from({ length: count }, () => ({ type: 'nombre femenino' }));

const CASES: Case[] = [
    {
        input: { word: 'canción', locale: 'es', freqRank: 1200, senses: sustantivo(2) },
        expected: {
            word: 'canción', locale: 'es', level: 'beginner', levels: ['beginner'], freqRank: 1200, length: 7,
            syllables: 2, stressedSyllable: 1, firstLetter: 'c', lastLetter: 'n', letters: 'accinnó',
            pos: 'nombre femenino', senseCount: 2, source: 'rae',
            hasAccent: 1, hasEnye: 0, hasDieresis: 0, hasTl: 0, hasDiphthong: 1, hasHiatus: 0, isProperNoun: 0,
        },
    },
    {
        input: { word: 'niño', locale: 'es', freqRank: 500, senses: [{ type: 'nombre masculino' }] },
        expected: {
            word: 'niño', locale: 'es', level: 'beginner', levels: ['beginner'], freqRank: 500, length: 4,
            syllables: 2, stressedSyllable: 0, firstLetter: 'n', lastLetter: 'o', letters: 'inoñ',
            pos: 'nombre masculino', senseCount: 1, source: 'rae',
            hasAccent: 0, hasEnye: 1, hasDieresis: 0, hasTl: 0, hasDiphthong: 0, hasHiatus: 0, isProperNoun: 0,
        },
    },
    {
        // Unranked word: advanced only.
        input: { word: 'pingüino', locale: 'es', freqRank: null },
        expected: {
            word: 'pingüino', locale: 'es', level: 'advanced', levels: ['advanced'], freqRank: null, length: 8,
            syllables: 3, stressedSyllable: 1, firstLetter: 'p', lastLetter: 'o', letters: 'giinnopü',
            pos: null, senseCount: 0, source: null,
            hasAccent: 0, hasEnye: 0, hasDieresis: 1, hasTl: 0, hasDiphthong: 1, hasHiatus: 0, isProperNoun: 0,
        },
    },
    {
        input: { word: 'atleta', locale: 'es', freqRank: 9000, senses: [{ type: 'nombre común' }] },
        expected: {
            word: 'atleta', locale: 'es', level: 'intermediate', levels: ['intermediate'], freqRank: 9000, length: 6,
            syllables: 3, stressedSyllable: 1, firstLetter: 'a', lastLetter: 'a', letters: 'aaeltt',
            pos: 'nombre común', senseCount: 1, source: 'rae',
            hasAccent: 0, hasEnye: 0, hasDieresis: 0, hasTl: 1, hasDiphthong: 0, hasHiatus: 0, isProperNoun: 0,
        },
    },
    {
        input: { word: 'país', locale: 'es', freqRank: 400, senses: [{ type: 'nombre masculino' }] },
        expected: {
            word: 'país', locale: 'es', level: 'beginner', levels: ['beginner'], freqRank: 400, length: 4,
            syllables: 2, stressedSyllable: 1, firstLetter: 'p', lastLetter: 's', letters: 'apsí',
            pos: 'nombre masculino', senseCount: 1, source: 'rae',
            hasAccent: 1, hasEnye: 0, hasDieresis: 0, hasTl: 0, hasDiphthong: 0, hasHiatus: 1, isProperNoun: 0,
        },
    },
    {
        input: { word: 'cuidado', locale: 'es', freqRank: 2000, senses: [{ type: 'nombre masculino' }] },
        expected: {
            word: 'cuidado', locale: 'es', level: 'beginner', levels: ['beginner'], freqRank: 2000, length: 7,
            syllables: 3, stressedSyllable: 1, firstLetter: 'c', lastLetter: 'o', letters: 'acddiou',
            pos: 'nombre masculino', senseCount: 1, source: 'rae',
            hasAccent: 0, hasEnye: 0, hasDieresis: 0, hasTl: 0, hasDiphthong: 1, hasHiatus: 0, isProperNoun: 0,
        },
    },
    {
        input: { word: 'ácido', locale: 'es', freqRank: 6000, senses: [{ type: 'adjetivo' }] },
        expected: {
            word: 'ácido', locale: 'es', level: 'intermediate', levels: ['intermediate'], freqRank: 6000, length: 5,
            syllables: 3, stressedSyllable: 0, firstLetter: 'a', lastLetter: 'o', letters: 'cdioá',
            pos: 'adjetivo', senseCount: 1, source: 'rae',
            hasAccent: 1, hasEnye: 0, hasDieresis: 0, hasTl: 0, hasDiphthong: 0, hasHiatus: 0, isProperNoun: 0,
        },
    },
    {
        label: 'constructor (es): unranked, no senses, consonant ending stressed on the last syllable',
        input: { word: 'constructor', locale: 'es', freqRank: null },
        expected: {
            word: 'constructor', locale: 'es', level: 'advanced', levels: ['advanced'], freqRank: null, length: 11,
            syllables: 3, stressedSyllable: 2, firstLetter: 'c', lastLetter: 'r', letters: 'ccnoorrsttu',
            pos: null, senseCount: 0, source: null,
            hasAccent: 0, hasEnye: 0, hasDieresis: 0, hasTl: 0, hasDiphthong: 0, hasHiatus: 0, isProperNoun: 0,
        },
    },
    {
        label: 'constructor (en): no syllable data, no diphthong/hiatus, source unknown (null) even with senses',
        input: { word: 'constructor', locale: 'en', freqRank: 40000, senses: [{ type: 'noun' }] },
        expected: {
            word: 'constructor', locale: 'en', level: 'advanced', levels: ['advanced'], freqRank: 40000, length: 11,
            syllables: null, stressedSyllable: null, firstLetter: 'c', lastLetter: 'r', letters: 'ccnoorrsttu',
            pos: 'noun', senseCount: 1, source: null,
            hasAccent: 0, hasEnye: 0, hasDieresis: 0, hasTl: 0, hasDiphthong: 0, hasHiatus: 0, isProperNoun: 0,
        },
    },
];

const derive = (input: Case['input'], wordSet: Set<string> = new Set()) => deriveWordRecord({ ...input, wordSet });

const caseLabel = (c: Case) => c.label ?? `${c.input.word} (${c.input.locale})`;

describe('deriveWordRecord', () => {
    test.each(CASES.map((c) => [caseLabel(c), c] as const))('derives every field of %s', (_label, { input, expected }) => {
        expect(derive(input)).toEqual(expect.objectContaining(expected));
    });

    test.each([
        ['ñandú', { firstLetter: 'ñ', lastLetter: 'u' }], // ñ kept, accented vowel stripped
        ['café', { firstLetter: 'c', lastLetter: 'e' }],
        ['üe', { firstLetter: 'u', lastLetter: 'e' }], // synthetic: ü at an edge becomes u
    ])('edge letters of %s are %o', (word, expected) => {
        expect(derive({ word, locale: 'es', freqRank: null })).toEqual(expect.objectContaining(expected));
    });

    test('flags a plural whose singular is in the word set', () => {
        const wordSet = new Set(['casa', 'casas']);

        expect(derive({ word: 'casas', locale: 'es', freqRank: null }, wordSet).isPlural).toBe(1);
        expect(derive({ word: 'casa', locale: 'es', freqRank: null }, wordSet).isPlural).toBe(0);
    });

    test('flags a gerund whose infinitive is in the word set as a verb form', () => {
        const wordSet = new Set(['cantar', 'cantando', 'casa']);

        expect(derive({ word: 'cantando', locale: 'es', freqRank: null }, wordSet).isVerbForm).toBe(1);
        expect(derive({ word: 'casa', locale: 'es', freqRank: null }, wordSet).isVerbForm).toBe(0);
    });

    test('flags a word of the proper nouns set as a proper noun, and keeps it in the levels', () => {
        const properNouns = new Set(['madrid']);
        const madrid = deriveWordRecord({ word: 'madrid', locale: 'es', freqRank: null, properNouns });

        expect(madrid.isProperNoun).toBe(1);
        expect(madrid.levels).toEqual(['advanced']);
        expect(deriveWordRecord({ word: 'casa', locale: 'es', freqRank: null, properNouns }).isProperNoun).toBe(0);
        expect(derive({ word: 'madrid', locale: 'es', freqRank: null }).isProperNoun).toBe(0);
    });

    test('a proper noun survives encodeRow → hydrateRow with its flag', () => {
        const record = deriveWordRecord({ word: 'jones', locale: 'en', freqRank: 1500, properNouns: new Set(['jones']) });

        expect(hydrateRow(encodeRow(record), 'en')).toEqual(record);
        expect(hydrateRow(encodeRow(record), 'en').isProperNoun).toBe(1);
    });

    test('a ranked word belongs only to its computed level', () => {
        const record = derive({ word: 'mesa', locale: 'es', freqRank: 2 });

        expect(record.level).toBe('beginner');
        expect(record.levels).toEqual(['beginner']);
    });
});

describe('computeLevel', () => {
    test.each([
        [5000, 'beginner'],
        [5001, 'intermediate'],
        [30000, 'intermediate'],
        [30001, 'advanced'],
    ] as const)('frequency rank %i is %s', (rank, level) => {
        expect(computeLevel(rank, 'es')).toBe(level);
        expect(computeLevel(rank, 'en')).toBe(level);
    });

    test('an unranked word is advanced', () => {
        expect(computeLevel(null, 'es')).toBe('advanced');
    });
});

describe('stressedSyllableIndex', () => {
    test.each([
        ['canción', 1],
        ['casa', 0],
        ['reloj', 1],
        ['sol', 0],
    ] as const)('%s is stressed on syllable %i', (word, index) => {
        expect(stressedSyllableIndex(syllabify(word))).toBe(index);
    });
});

describe('chunk rows', () => {
    test.each(CASES.map((c) => [caseLabel(c), c] as const))('%s survives encodeRow → hydrateRow unchanged', (_label, { input }) => {
        const record = derive(input);

        expect(hydrateRow(encodeRow(record), input.locale)).toEqual(record);
    });

    test('encodes levels and flags as bitmasks and trims trailing null/0 fields', () => {
        const pingüino = derive(CASES[2].input);

        // levels: advanced 4; flags: hasDieresis (bit 2) 4 | hasDiphthong (bit 4) 16.
        expect(encodeRow(pingüino)).toEqual(['pingüino', null, 4, 20, 3, 1]);
    });

    test('keeps a null in the middle of the row and trims only the trailing ones', () => {
        const constructorEn = derive(CASES[8].input);

        expect(encodeRow(constructorEn)).toEqual(['constructor', 40000, 4, 0, null, null, 'noun', 1]);
    });

    test('hydrateChunk returns one record per row with the chunk locale', () => {
        const chunk: WordChunk = { version: 2, locale: 'es', level: 'beginner', fields: CHUNK_FIELDS, rows: [['niño', 500, 1, 2, 2, 0, 'nombre masculino', 1, 'rae']] };

        expect(hydrateChunk(chunk)).toEqual([derive(CASES[1].input)]);
    });

    test.each([
        ['version 1', { version: 1, fields: CHUNK_FIELDS }],
        ['reordered fields', { version: 2, fields: ['freqRank', ...CHUNK_FIELDS.filter((f) => f !== 'freqRank')] }],
    ])('hydrateChunk rejects a chunk with %s', (_label, overrides) => {
        const chunk = { locale: 'es', level: 'beginner', rows: [['niño']], ...overrides } as unknown as WordChunk;

        expect(() => hydrateChunk(chunk)).toThrow('Unsupported word chunk format');
    });
});
