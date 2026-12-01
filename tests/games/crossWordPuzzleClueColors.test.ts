import * as crosswordConfig from '@games/crossWordPuzzle/config';

type ClueColor = { background: string; text: string };

// Read loosely so a missing export fails the assertion below instead of the compile step.
const CLUE_COLORS = (crosswordConfig as unknown as { CLUE_COLORS?: ClueColor[] }).CLUE_COLORS ?? [];

/** WCAG 2.x relative luminance of a `#RRGGBB` colour. */
const luminance = (hex: string): number => {
    const [r, g, b] = [1, 3, 5].map((start) => {
        const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string): number => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
};

describe('crossword clue colours', () => {
    test('every clue colour has a text colour with at least 4.5:1 contrast (WCAG AA)', () => {
        const belowAA = CLUE_COLORS.filter(({ background, text }) => !(contrast(background, text) >= 4.5));

        expect(CLUE_COLORS.length).toBeGreaterThan(0);
        CLUE_COLORS.forEach(({ background, text }) => {
            expect(background).toMatch(/^#[0-9a-f]{6}$/i);
            expect(text).toMatch(/^#[0-9a-f]{6}$/i);
        });
        expect(belowAA).toEqual([]);
    });
});
