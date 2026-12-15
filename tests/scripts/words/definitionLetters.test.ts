import { WordEntry } from '@models/types';
import { computeLettersWithoutDefinitions } from '../../../scripts/words/definitionLetters';

type Band = 'beginner' | 'intermediate' | 'advanced';

const entry = (wordLevel: Band, senses = 1, definition = 'Sentido corriente de la palabra'): WordEntry =>
    ({
        wordLevel,
        definitions: Array.from({ length: senses }, (_, i) => ({ number: i + 1, type: 'nombre', definition })),
    }) as WordEntry;

/** `count` words starting with `letter`, all of the given band. */
const words = (letter: string, count: number, make: () => WordEntry): Record<string, WordEntry> =>
    Object.fromEntries(Array.from({ length: count }, (_, i) => [`${letter}palabra${i}`, make()]));

describe('computeLettersWithoutDefinitions', () => {
    // Letters a-f carry the cases below; every other letter has no words and is always in every set.
    const definitions: Record<string, Record<string, WordEntry>> = {
        a: words('a', 4, () => entry('beginner')),
        b: words('b', 5, () => entry('beginner')),
        c: { ...words('c', 4, () => entry('beginner')), cotra: entry('intermediate') },
        d: { ...words('d', 4, () => entry('beginner')), dado: entry('beginner', 1, 'Cubo de un dado') },
        e: words('e', 5, () => entry('intermediate', 1)),
        f: words('f', 5, () => entry('intermediate', 2)),
    };
    const caseLetters = (letters: string[]) => letters.filter((letter) => 'abcdef'.includes(letter));

    test('a letter is without definitions at a level when fewer than 5 words of that band are playable there', () => {
        const sets = computeLettersWithoutDefinitions(definitions);

        expect(caseLetters(sets.beginner)).toEqual(['a', 'c', 'd', 'e', 'f']);
        expect(caseLetters(sets.intermediate)).toEqual(['a', 'b', 'c', 'd', 'e']);
        expect(caseLetters(sets.advanced)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
        expect(sets.beginner).toContain('z');
    });
});
