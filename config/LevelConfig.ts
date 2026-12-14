import { LevelConfig } from '@models/types';

const LevelsConfig: LevelConfig[] = [
    {
        level: 'beginner',
        totalChunks: { en: 1, es: 1 },
        minimumPopulatedCount: { en: 4811, es: 4755 },
    },
    {
        level: 'intermediate',
        totalChunks: { en: 1, es: 1 },
        minimumPopulatedCount: { en: 22504, es: 20177 },
    },
    {
        level: 'advanced',
        totalChunks: { en: 4, es: 7 },
        minimumPopulatedCount: { en: 329857, es: 666677 },
    },
];

/**
 * Frequency bands of the computed level, per locale: rank ≤ beginner → beginner, ≤ intermediate →
 * intermediate, else advanced (JUE-0017 calibration; beginner 5000 by owner decision).
 */
export const LEVEL_BANDS: Record<string, { beginner: number; intermediate: number }> = {
    es: { beginner: 5000, intermediate: 30000 },
    en: { beginner: 5000, intermediate: 30000 },
};

export default LevelsConfig;
