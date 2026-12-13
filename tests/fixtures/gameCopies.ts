/**
 * Every game's copy (description + rules) keyed by game id, so config and parity tests can walk all
 * games now that each copy lives in its own module. gamesConfig.test checks the keys match GamesCards.
 */
import { AccentFixerCopy } from '@config/games/accentFixer';
import { CrossWordPuzzleCopy } from '@config/games/crossWordPuzzle';
import { DefinitionMasterCopy } from '@config/games/definitionMaster';
import { LetterMatcherCopy } from '@config/games/letterMatcher';
import { SpellingBeeCopy } from '@config/games/spellingBee';
import { SpellTowerCopy } from '@config/games/spellTower';
import { SyllableSplitterCopy } from '@config/games/syllableSplitter';
import { WordBuilderCopy } from '@config/games/wordBuilder';
import { WordChainCopy } from '@config/games/wordChain';
import { WordFinderCopy } from '@config/games/wordFinder';
import { WordsRainCopy } from '@config/games/wordsRain';
import { GameCopy } from '@models/interfaces';

const GAME_COPIES: Record<string, GameCopy> = {
    spellTower: SpellTowerCopy,
    wordsRain: WordsRainCopy,
    wordBuilder: WordBuilderCopy,
    wordFinder: WordFinderCopy,
    definitionMaster: DefinitionMasterCopy,
    crossWordPuzzle: CrossWordPuzzleCopy,
    accentFixer: AccentFixerCopy,
    letterMatcher: LetterMatcherCopy,
    syllableSplitter: SyllableSplitterCopy,
    spellingBee: SpellingBeeCopy,
    wordChain: WordChainCopy,
};

export { GAME_COPIES };
