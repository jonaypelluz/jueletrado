/**
 * JUE-0017 spike — simulates candidate frequency bands (LEVEL_BANDS) on the real data and reports, per
 * locale, band and level: how many words each level gets, its median frequency rank and length, the
 * intermediate∩advanced overlap, and what every word game gets after its own filters.
 *
 * Run from the repo root:  node ops/jobs/spikes/JUE-0017/run.cjs
 * Writes ops/jobs/spikes/JUE-0017/results.md (and prints it). Deterministic (fixed-seed Math.random).
 *
 * Words come from the served chunks (public/words/<locale>/*.json, v2 rows: word, freqRank, levels, ...).
 * A ranked word is re-levelled by the candidate bands (computeLevel's rule). An unranked word follows one of
 * two policies: `lists` = keep every source list that contains it (what words:build does today, the cause of
 * the I∩A overlap), `rank` = advanced only (a level is a frequency band; no rank → rarer than rank 200,000).
 * The game filters (length windows, eligibility) are the same as JUE-0008/measure.ts, which cites their source.
 */
import fs from 'fs';
import path from 'path';
import { buildChallenge } from '@utils/AccentGameProcessor';
import { buildLetterChallenge } from '@utils/LetterMatchProcessor';
import { syllabify } from '@utils/SyllableSplitter';
import { crosswordKey, formatDefinition } from '@utils/DefinitionPicker';
import { generateCrossword } from '@utils/CrosswordGenerator';
import { isUsableClue } from '@utils/SpellingComparer';
import { levelsOfMask } from '@utils/WordRecord';
import createChangeRules from '@config/ChangeRules';
import { AccentedVowels } from '@config/AccentRules';
import { LEVEL_BANDS } from '@config/LevelConfig';

let seed = 17017;
Math.random = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Level = 'beginner' | 'intermediate' | 'advanced';
type Locale = 'es' | 'en';
type Policy = 'lists' | 'rank';
type Bands = { beginner: number; intermediate: number };
type Row = { word: string; rank: number | null; lists: Level[] };

const ROOT = process.cwd();
const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced'];
const LOCALES: Locale[] = ['es', 'en'];
const UNRANKED = 200001; // the frequency lists stop at rank 200,000
const CANDIDATES: Bands[] = [
    { beginner: 3000, intermediate: 10000 },
    { beginner: 3000, intermediate: 20000 },
    { beginner: 3000, intermediate: 30000 },
    { beginner: 5000, intermediate: 20000 },
    { beginner: 5000, intermediate: 30000 },
    { beginner: 5000, intermediate: 50000 },
];

const md: string[] = [];
const out = (line = '') => md.push(line);
const fmt = (n: number) => n.toLocaleString('es-ES');
const pct = (n: number, d: number) => (d === 0 ? '—' : `${((100 * n) / d).toFixed(1)}%`);
const median = (xs: number[]): number => {
    if (xs.length === 0) return NaN;
    const s = [...xs].sort((a, b) => a - b);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};
const showRank = (r: number) => (Number.isNaN(r) ? '—' : r >= UNRANKED ? 'unranked' : fmt(r));

// ---------- data ----------
const loadRows = (locale: Locale): Row[] => {
    const dir = path.join(ROOT, 'public/words', locale);
    const seen = new Map<string, Row>();
    for (const f of fs.readdirSync(dir).filter((x) => /^(beginner|intermediate|advanced)_\d+\.json$/.test(x))) {
        const chunk = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as { rows: [string, number | null, number][] };
        for (const [word, rank, mask] of chunk.rows) {
            if (!seen.has(word)) seen.set(word, { word, rank: rank ?? null, lists: levelsOfMask(mask) });
        }
    }
    return [...seen.values()];
};

type DefEntry = { definitions: { definition?: string; type?: string }[] };
/** Every definition word, and the ones only in a `*_advanced.json` file: the game fetches that file at
 * level advanced only (`services/WordsService.ts:385`), so those words are never served below it. */
const loadDefinitionWords = (locale: Locale): { all: Map<string, DefEntry>; advancedOnly: Set<string> } => {
    const dir = path.join(ROOT, 'public/definitions', locale);
    const all = new Map<string, DefEntry>();
    const advancedOnly = new Set<string>();
    // main files first so a word in both keeps the main copy (getDefinitions' merge order)
    const files = fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort((a, b) => Number(a.includes('_advanced')) - Number(b.includes('_advanced')));
    for (const f of files) {
        const file = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Record<string, DefEntry>;
        for (const [w, e] of Object.entries(file)) {
            if (all.has(w)) continue;
            all.set(w, e);
            if (f.includes('_advanced')) advancedOnly.add(w);
        }
    }
    return { all, advancedOnly };
};

const loadFrequency = (locale: Locale): Map<string, number> => {
    const rank = new Map<string, number>();
    fs.readFileSync(path.join(ROOT, `ops/scripts/frequency/wordfreq_${locale}.txt`), 'utf8')
        .split('\n')
        .forEach((w, i) => {
            const word = w.trim();
            if (word && !rank.has(word)) rank.set(word, i + 1);
        });
    return rank;
};

const levelOfRank = (rank: number, bands: Bands): Level =>
    rank <= bands.beginner ? 'beginner' : rank <= bands.intermediate ? 'intermediate' : 'advanced';

/** Level sets under the bands and the unranked-word policy (each ranked word in exactly one level). */
const levelSets = (rows: Row[], bands: Bands, policy: Policy): Record<Level, string[]> => {
    const sets: Record<Level, string[]> = { beginner: [], intermediate: [], advanced: [] };
    for (const { word, rank, lists } of rows) {
        if (rank !== null) sets[levelOfRank(rank, bands)].push(word);
        else if (policy === 'lists' && lists.length > 0) lists.forEach((l) => sets[l].push(word));
        else sets.advanced.push(word);
    }
    return sets;
};

// ---------- game filters (same as JUE-0008/measure.ts, which cites the game code) ----------
type Window = { min: number; max?: number };
const inWindow = (w: string, win: Window) => w.length >= win.min && (win.max === undefined || w.length <= win.max);
const W = (b: Window, i: Window, a: Window): Record<Level, Window> => ({ beginner: b, intermediate: i, advanced: a });
const TOWER = W({ min: 4 }, { min: 4 }, { min: 4 });
const FINDER = W({ min: 3, max: 4 }, { min: 4, max: 6 }, { min: 6, max: 9 });
const ACCENT = W({ min: 4, max: 6 }, { min: 5, max: 8 }, { min: 6 });
const MATCHER = W({ min: 4, max: 6 }, { min: 4, max: 8 }, { min: 6 });
const SYLLABLE = W({ min: 4, max: 6 }, { min: 5, max: 8 }, { min: 6, max: 12 });
const syllableEligible = (w: string) =>
    /^[a-záéíóúüñ]+$/.test(w) && !/^(sub[lr]|abrog|abrup)/.test(w) && !/y[^aeiouáéíóú]|[^aeiouáéíóúü]y$/.test(w) && !/tl/.test(w) && syllabify(w).length >= 2;

type GameDef = { name: string; locales: Locale[]; shown: number; eligible: (w: string, level: Level) => boolean };

// ---------- report ----------
out('# JUE-0017 — frequency band simulation');
out();
out('Generated by `node ops/jobs/spikes/JUE-0017/run.cjs`. `rank` = position in `ops/scripts/frequency/wordfreq_<locale>.txt` (1 = most frequent; the list stops at 200,000, a word not in it is `unranked`). Medians count an unranked word as rank 200,001.');
out();

for (const locale of LOCALES) {
    const rows = loadRows(locale);
    const freq = loadFrequency(locale);
    const rankOf = new Map(rows.map((r) => [r.word, r.rank ?? UNRANKED]));
    const fullWordSet = new Set(rows.map((r) => r.word));
    const rules = createChangeRules(locale);

    out(`# ${locale.toUpperCase()}`);
    out();

    // ---- where the words sit on the frequency list ----
    const ranked = rows.filter((r) => r.rank !== null);
    out('## Served words by frequency rank');
    out();
    out(`Served words: ${fmt(rows.length)}; ranked: ${fmt(ranked.length)} (${pct(ranked.length, rows.length)}); unranked: ${fmt(rows.length - ranked.length)}. Frequency list entries that are a served word: ${fmt(ranked.length)} of ${fmt(freq.size)}.`);
    out();
    const edges = [1000, 2000, 3000, 5000, 10000, 20000, 30000, 50000, 100000, 200000];
    out('| rank ≤ | served words | of them length ≥ 4 | median length |');
    out('|---:|---:|---:|---:|');
    for (const e of edges) {
        const ws = ranked.filter((r) => r.rank! <= e).map((r) => r.word);
        out(`| ${fmt(e)} | ${fmt(ws.length)} | ${fmt(ws.filter((w) => w.length >= 4).length)} | ${median(ws.map((w) => w.length))} |`);
    }
    out();

    // ---- unranked words by source list ----
    const unranked = rows.filter((r) => r.rank === null);
    const listCombos = new Map<string, number>();
    for (const r of unranked) listCombos.set(r.lists.join('+') || '(none)', (listCombos.get(r.lists.join('+') || '(none)') ?? 0) + 1);
    out('Unranked words by the source lists that contain them (today they stay in every one, `levelsFor`):');
    out();
    out('| lists | words |');
    out('|---|---:|');
    for (const [k, v] of [...listCombos.entries()].sort((a, b) => b[1] - a[1])) out(`| ${k} | ${fmt(v)} |`);
    out();

    // ---- level profile per candidate ----
    const today = LEVEL_BANDS[locale];
    out(`## Level profile per candidate (today's LEVEL_BANDS: ${today.beginner} / ${today.intermediate})`);
    out();
    out('| bands (B / I) | unranked policy | level | words | median rank | median length | unranked share | I∩A / I |');
    out('|---|---|---|---:|---:|---:|---:|---:|');
    const policies: Policy[] = ['lists', 'rank'];
    for (const bands of CANDIDATES) {
        for (const policy of policies) {
            const sets = levelSets(rows, bands, policy);
            const adv = new Set(sets.advanced);
            const overlap = sets.intermediate.filter((w) => adv.has(w)).length;
            for (const level of LEVELS) {
                const ws = sets[level];
                const unr = ws.filter((w) => rankOf.get(w) === UNRANKED).length;
                out(
                    `| ${fmt(bands.beginner)} / ${fmt(bands.intermediate)} | ${policy} | ${level} | ${fmt(ws.length)} | ${showRank(median(ws.map((w) => rankOf.get(w)!)))} | ${median(ws.map((w) => w.length))} | ${pct(unr, ws.length)} | ${level === 'intermediate' ? pct(overlap, ws.length) : ''} |`,
                );
            }
        }
    }
    out();

    // ---- per game, rank policy ----
    const games: GameDef[] = [
        { name: 'spellTower / wordsRain', locales: ['es', 'en'], shown: 15, eligible: (w, l) => inWindow(w, TOWER[l]) },
        { name: 'wordFinder', locales: ['es', 'en'], shown: 10, eligible: (w, l) => inWindow(w, FINDER[l]) },
        { name: 'accentFixer', locales: ['es'], shown: 10, eligible: (w, l) => inWindow(w, ACCENT[l]) && buildChallenge(w, fullWordSet) !== null },
        { name: 'letterMatcher', locales: ['es', 'en'], shown: 10, eligible: (w, l) => inWindow(w, MATCHER[l]) && buildLetterChallenge(w, rules, fullWordSet) !== null },
        { name: 'syllableSplitter', locales: ['es'], shown: 10, eligible: (w, l) => inWindow(w, SYLLABLE[l]) && syllableEligible(w) },
    ];
    out('## Word games per candidate (unranked policy `rank`)');
    out();
    out('`eligible` = distinct words the game can show at that level after its own filters; `sessions` = eligible ÷ words shown per session (sessions before the pool must repeat if draws never repeated).');
    out();
    out('| bands (B / I) | game | level | eligible | sessions | median rank | median length |');
    out('|---|---|---|---:|---:|---:|---:|');
    for (const bands of CANDIDATES) {
        const sets = levelSets(rows, bands, 'rank');
        for (const g of games.filter((x) => x.locales.includes(locale))) {
            for (const level of LEVELS) {
                const ws = sets[level].filter((w) => g.eligible(w, level));
                out(
                    `| ${fmt(bands.beginner)} / ${fmt(bands.intermediate)} | ${g.name} | ${level} | ${fmt(ws.length)} | ${fmt(Math.floor(ws.length / g.shown))} | ${showRank(median(ws.map((w) => rankOf.get(w)!)))} | ${median(ws.map((w) => w.length))} |`,
                );
            }
        }
    }
    out();

    // ---- definition games: level = band of the definition word ----
    const { all: defs, advancedOnly } = loadDefinitionWords(locale);
    const usable = [...defs.entries()].filter(
        ([w, e]) => Array.from(w).length >= 4 && e.definitions?.some((d) => isUsableClue({ word: w, definition: formatDefinition(d.definition ?? ''), type: d.type ?? '' }, locale)),
    );
    const defRank = (w: string) => rankOf.get(w) ?? freq.get(w) ?? UNRANKED;
    // in the level's band AND served at that level (an advanced-file-only word only at advanced)
    const inLevel = (w: string, bands: Bands, level: Level) =>
        levelOfRank(defRank(w), bands) === level && (level === 'advanced' || !advancedOnly.has(w));
    out('## Definition games if the level is the band of the word (spellingBee, definitionMaster, crossWordPuzzle)');
    out();
    out(`Definition words ≥ 4 letters with at least one usable clue (\`isUsableClue\` on any sense): ${fmt(usable.length)}. A word not served in public/words takes its rank from the frequency list. A word only in a \`*_advanced.json\` file counts at advanced only (the game fetches that file only there). \`letters < 10\` = first letters with fewer than 10 such words in the level (definitionMaster plays one letter per session, 10 words; < 5 cannot fill its 5 options).`);
    out();
    out('| bands (B / I) | level | words | median rank | median length | letters < 5 | letters < 10 |');
    out('|---|---|---:|---:|---:|---|---|');
    const baseLetter = (w: string) => {
        const c = Array.from(w)[0];
        return (AccentedVowels[c] ?? c).replace('ñ', 'n');
    };
    const letters = [...new Set(usable.map(([w]) => baseLetter(w)))].filter((c) => /^[a-z]$/.test(c)).sort();
    for (const bands of CANDIDATES) {
        for (const level of LEVELS) {
            const ws = usable.map(([w]) => w).filter((w) => inLevel(w, bands, level));
            const perLetter = new Map<string, number>();
            ws.forEach((w) => perLetter.set(baseLetter(w), (perLetter.get(baseLetter(w)) ?? 0) + 1));
            const under = (n: number) => letters.filter((c) => (perLetter.get(c) ?? 0) < n);
            const list = (cs: string[]) => (cs.length ? `${cs.length}: ${cs.join(' ')}` : '0');
            out(
                `| ${fmt(bands.beginner)} / ${fmt(bands.intermediate)} | ${level} | ${fmt(ws.length)} | ${showRank(median(ws.map(defRank)))} | ${median(ws.map((w) => w.length))} | ${list(under(5))} | ${list(under(10))} |`,
            );
        }
    }
    out();
    // definitionMaster keeps its senses minimum (1 / 2 / 3) on top of the band?
    const MIN_SENSES: Record<Level, number> = { beginner: 1, intermediate: 2, advanced: 3 };
    out('definitionMaster with its senses minimum (`MIN_DEFINITIONS_BY_LEVEL` 1 / 2 / 3) on top of the band:');
    out();
    out('| bands (B / I) | level | words | median rank | letters < 5 |');
    out('|---|---|---:|---:|---|');
    for (const bands of CANDIDATES) {
        for (const level of LEVELS) {
            const ws = usable.filter(([w, e]) => inLevel(w, bands, level) && e.definitions.length >= MIN_SENSES[level]).map(([w]) => w);
            const perLetter = new Map<string, number>();
            ws.forEach((w) => perLetter.set(baseLetter(w), (perLetter.get(baseLetter(w)) ?? 0) + 1));
            const under = letters.filter((c) => (perLetter.get(c) ?? 0) < 5);
            out(`| ${fmt(bands.beginner)} / ${fmt(bands.intermediate)} | ${level} | ${fmt(ws.length)} | ${showRank(median(ws.map(defRank)))} | ${under.length ? `${under.length}: ${under.join(' ')}` : '0'} |`);
        }
    }
    out();

    out('Crossword: accent-stripped keys per level, and `generateCrossword` as the game runs it (6 random letters per batch, up to 3 batches, 4 / 6 / 8 words, grid 15), 100 trials per level.');
    out();
    out('| bands (B / I) | level | keys | median key length | full layout | median placed length |');
    out('|---|---|---:|---:|---:|---:|');
    const TARGETS: Record<Level, number> = { beginner: 4, intermediate: 6, advanced: 8 };
    for (const bands of CANDIDATES) {
        for (const level of LEVELS) {
            const levelWords = usable.map(([w]) => w).filter((w) => inLevel(w, bands, level));
            const keys = [...new Set(levelWords.map(crosswordKey))];
            const byLetter = new Map<string, string[]>();
            for (const w of levelWords) {
                const k = crosswordKey(w);
                byLetter.set(baseLetter(w), [...(byLetter.get(baseLetter(w)) ?? []), k]);
            }
            let ok = 0;
            const placedLens: number[] = [];
            for (let t = 0; t < 100; t++) {
                let placed = null;
                for (let b = 0; b < 3 && !placed; b++) {
                    const ls = [...letters].sort(() => 0.5 - Math.random()).slice(0, 6);
                    placed = generateCrossword([...new Set(ls.flatMap((l) => byLetter.get(l) ?? []))], TARGETS[level], 15);
                }
                if (placed) {
                    ok++;
                    placed.forEach((p) => placedLens.push(p.word.length));
                }
            }
            out(`| ${fmt(bands.beginner)} / ${fmt(bands.intermediate)} | ${level} | ${fmt(keys.length)} | ${median(keys.map((k) => k.length))} | ${ok}/100 | ${median(placedLens)} |`);
        }
    }
    out();

    // ---- wordBuilder: the level picks the dictionary ----
    out('## wordBuilder if the level picks the dictionary (rank ≤ B / rank ≤ I / every word)');
    out();
    out('400 random letter sets (4 consonants + 2 vowels, as `useWordBuilder`); a word counts when every letter is in the set (ü never matches; es: an accented vowel counts as its base vowel, as the game adds the accented variants; en: an accented vowel never matches), length ≥ 2 (`filterWordsByLetters`).');
    out();
    out('| bands (B / I) | dictionary | median findable words | sets with < 5 words | sets with 0 words | median rank | median length |');
    out('|---|---|---:|---:|---:|---:|---:|');
    const cons = (locale === 'es' ? 'bcdfghjklmnñpqrstvwxyz' : 'bcdfghjklmnpqrstvwxyz').split('');
    const vow = 'aeiou'.split('');
    const pick = (xs: string[], n: number) => [...xs].sort(() => Math.random() - 0.5).slice(0, n);
    const sets400 = Array.from({ length: 400 }, () => new Set([...pick(cons, 4), ...pick(vow, 2)]));
    const alphabet = [...cons, ...vow];
    const BAD = 1 << 30; // a character outside the alphabet: never findable
    const maskOf = (chars: Iterable<string>) => {
        let m = 0;
        for (const c of chars) {
            // as the game: ü is never findable; es adds the accented variant of each vowel, en does not
            const i = alphabet.indexOf(locale === 'es' ? (AccentedVowels[c] ?? c) : c);
            m |= i === -1 ? BAD : 1 << i;
        }
        return m;
    };
    const playable = rows.filter((r) => r.word.length >= 2).map((r) => ({ mask: maskOf(r.word), rank: r.rank ?? UNRANKED, len: r.word.length }));
    const setMasks = sets400.map((s) => maskOf(s));
    // per dictionary: findable words per set, and rank/length medians over every findable word of every set
    const countsCache = new Map<number, { counts: number[]; rank: number; len: number }>();
    const statsFor = (max: number) => {
        if (!countsCache.has(max)) {
            const dict = playable.filter((p) => p.rank <= max);
            const ranks: number[] = [];
            const lens: number[] = [];
            const counts = setMasks.map((sm) => {
                let n = 0;
                for (const p of dict) {
                    if ((p.mask & ~sm) !== 0) continue;
                    n++;
                    ranks.push(p.rank);
                    lens.push(p.len);
                }
                return n;
            });
            countsCache.set(max, { counts, rank: median(ranks), len: median(lens) });
        }
        return countsCache.get(max)!;
    };
    for (const bands of CANDIDATES) {
        for (const [label, max] of [
            [`rank ≤ ${fmt(bands.beginner)}`, bands.beginner],
            [`rank ≤ ${fmt(bands.intermediate)}`, bands.intermediate],
            ['every word', Infinity],
        ] as [string, number][]) {
            const { counts, rank, len } = statsFor(max);
            out(`| ${fmt(bands.beginner)} / ${fmt(bands.intermediate)} | ${label} | ${median(counts)} | ${counts.filter((c) => c < 5).length} | ${counts.filter((c) => c === 0).length} | ${showRank(rank)} | ${len} |`);
        }
    }
    out();
}

const text = md.join('\n');
fs.writeFileSync(path.join(__dirname, 'results.md'), `${text}\n`);
console.log(text);
