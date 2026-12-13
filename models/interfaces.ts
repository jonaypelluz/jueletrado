import { BaseInfo, GameRules, LocaleType, Translation } from '@models/types';

export interface LogLevels {
    LOG_LEVEL?: 'error' | 'warn' | 'info' | 'test';
}

export interface Translations {
    [key: string]: Translation;
}

export interface ContentItemPreConfig extends Omit<BaseInfo, 'link'> {}

export interface ContentPreConfig {
    [key: string]: ContentItemPreConfig[];
}

export interface ICell {
    char: string;
    color: string;
    filled: boolean;
    isCorrect: boolean;
    isHint?: boolean;
    isLocked?: boolean;
    /** Clue number and 1-based letter position of every word crossing this cell. */
    clues?: { clue: number; position: number }[];
    /** Clue numbers of the words starting on this cell. */
    startNumbers?: number[];
    /** A wrong letter is typed in the cell. */
    isWrong?: boolean;
}

export interface GameCardPreConfig extends Omit<BaseInfo, 'title' | 'link' | 'description' | 'subtitle'> {
    title: LocaleType;
    subtitle: LocaleType;
}

/** One game's description and rules in both languages (`config/games/<gameId>.ts`), imported only by its page. */
export interface GameCopy {
    id: string;
    description: LocaleType;
    gameRules: { en: GameRules; es: GameRules };
}
