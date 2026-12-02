import type WordGameProcessor from '@utils/WordGameProcessor';

/** Draws per game before giving up on reaching the target (JUE-0013). */
export const MAX_DRAWS = 10;

type OptionsProcessor = Pick<WordGameProcessor, 'processWord' | 'processWordWithAccent'>;

/** Correct word first, then its misspellings; null when the word has no misspelling to play. */
export function getPlayableOptions(processor: OptionsProcessor, word: string): string[] | null {
    const options = processor.processWord(word);
    const final = options.length === 1 ? processor.processWordWithAccent(options[0]) : options;
    return final.length >= 2 ? final : null;
}

/**
 * Repeats `draw` until `isDone`, an empty draw, a draw of only words already seen, or MAX_DRAWS.
 * Words are deduped across draws. Returns null when `isCancelled` turns true after a draw.
 */
export async function drawUntil<T>(
    draw: () => Promise<string[]>,
    build: (word: string) => T | null,
    isDone: (items: T[]) => boolean,
    isCancelled: () => boolean,
): Promise<T[] | null> {
    const seen = new Set<string>();
    const items: T[] = [];
    for (let i = 0; i < MAX_DRAWS && !isDone(items); i++) {
        const words = await draw();
        if (isCancelled()) return null;
        const fresh = words.filter((word) => !seen.has(word));
        for (const word of fresh) {
            seen.add(word);
            const item = build(word);
            if (item !== null) items.push(item);
        }
        if (fresh.length === 0) break;
    }
    return items;
}
