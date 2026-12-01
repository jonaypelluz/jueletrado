export const GRID_SIZE = 15;

export const WORDS_PER_LEVEL: Record<string, number> = {
    beginner: 4,
    intermediate: 6,
    advanced: 8,
};

export type ClueColor = { background: string; text: string };

/** Clue colours with a text colour that reaches WCAG AA (≥ 4.5:1) on them. */
export const CLUE_COLORS: ClueColor[] = [
    { background: '#1677FF', text: '#000000' },
    { background: '#008000', text: '#FFFFFF' },
    { background: '#FFFF00', text: '#000000' },
    { background: '#FFA500', text: '#000000' },
    { background: '#800080', text: '#FFFFFF' },
    { background: '#A52A2A', text: '#FFFFFF' },
    { background: '#FFC0CB', text: '#000000' },
    { background: '#00FFFF', text: '#000000' },
    { background: '#FF00FF', text: '#000000' },
    { background: '#008080', text: '#FFFFFF' },
    { background: '#000080', text: '#FFFFFF' },
    { background: '#800000', text: '#FFFFFF' },
    { background: '#808000', text: '#000000' },
    { background: '#FFD700', text: '#000000' },
];
