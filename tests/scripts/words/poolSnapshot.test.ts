/**
 * @jest-environment node
 */
import fs from 'fs';
import path from 'path';
import { WORD_GROUP_KEYS } from '../../../config/WordGroupConfig';
import { countAllLocales, diffPools } from '../../../scripts/words/levelCounts';
import { LEVELS, LOCALES } from '../../../scripts/words/wordAudit';

// Pool identity for the v2 data layer (JUE-0009 Phase 2): every level-counts pool rebuilt from the
// v2 chunks through matchesQuery and the games' own query objects must have the same count and
// hash as the baseline frozen from the legacy lists and filters before the change. JUE-0012 changed
// the lists on purpose (blocklisted words out, proper nouns back with isProperNoun) and refreshed it
// with `yarn words:level-counts --out tests/fixtures/pools/phase2-baseline.json`.
// JUE-0009 Phase 3 refreshed it again: the D9 sense order and the RAE re-crawl change sense 1 and
// sense counts, which moves the spellingBee/definitionMaster pools (none newly below its minimum), and
// `juan` left the es beginner list (each es beginner pool −1).
// JUE-0009 Phase 4 refreshed it again: the es.wiktionary import adds ~58.6k es definitions and
// ~14.4k list words (mostly advanced), which grows the definition-game pools by level (none newly
// below its minimum).
// JUE-0011 refreshed it again: the prefetch pools use each game's per-level window (WORDS_FINDER, ACCENT,
// MATCHER, SYLLABLE change) and WORDS_DAILY is no longer prefetched (its prefetch rows are gone).
// JUE-0014 refreshed it: the sentence-aware `formatDefinition` moves the spellingBee pools (none newly below its minimum).
// JUE-0009 Phase 5 refreshed it again: words:audit --fix drops the en definitions not in wordfreq (D10)
// and the archaic/obsolete senses (D11), which shrinks the en definition-game pools (none newly below
// its minimum); es unchanged.
// JUE-0015 refreshed it: RAE entries for ~70 es k/w lemmas grow the es k/w definition-game pools
// (only growth; none newly below its minimum).
// JUE-0018 refreshed it: LEVEL_BANDS 5000 / 30,000 and unranked words served only in advanced move
// every word-list pool (beginner grows, es intermediate shrinks), and the 7,061 en D10 words left the
// lists (en advanced shrinks). The lists re-filed by level move one D9 sense order (yoyo: es beginner
// spellingBee y +1); no other definition-game pool changes, none newly below its minimum.
// JUE-0019 refreshed it: the definition games count only the level's frequency band (`wordLevel`) and skip
// the level's generated LETTERS_WITHOUT_DEFINITIONS (en j/k/l/z counted again, es k/w/y/z dropped below
// advanced), so the definition-game and crossword pools shrink; wordBuilder is cumulative (intermediate and
// advanced grow). None newly below its minimum.
const BASELINE = path.join(__dirname, '../../fixtures/pools/phase2-baseline.json');

type Snapshot = Record<string, { count: number; min: number | null; hash?: string }>;

let baseline: Snapshot;
let current: Snapshot;

beforeAll(async () => {
    baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf-8'));
    current = await countAllLocales();
}, 300000);

test('the baseline snapshots every prefetch group and the wordChain seed per locale and level', () => {
    const expected = LOCALES.flatMap((locale) =>
        LEVELS.flatMap((level) => [
            ...WORD_GROUP_KEYS.map((key) => `${locale}/${level}/prefetch/${key}`),
            `${locale}/${level}/wordChain/seed`,
        ]),
    );

    expect(expected.filter((key) => !(key in baseline))).toEqual([]);
});

test('every game pool built from the v2 chunks is identical to the pre-change baseline', () => {
    expect(Object.values(baseline).every((entry) => typeof entry.hash === 'string')).toBe(true);
    expect(diffPools(baseline, current)).toEqual([]);
});
