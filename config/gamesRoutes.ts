import { Translations } from '@models/interfaces';

// Game routes and locales: no game copy here, so the layout (WordsContext, config/routes.ts) and the game lists
// can import it without pulling any game's description or rules (those live in config/games/<gameId>.ts).

const GamesRoutes: Translations = {
    es: {
        spellTower: '/juegos/la-torre-de-la-ortografia',
        wordsRain: '/juegos/lluvia-de-palabras',
        wordBuilder: '/juegos/constructor-de-palabras',
        wordFinder: '/juegos/buscador-de-palabras',
        definitionMaster: '/juegos/maestro-de-las-definiciones',
        crossWordPuzzle: '/juegos/crucigramas',
        accentFixer: '/juegos/corregidor-de-acentos',
        letterMatcher: '/juegos/maestro-de-letras',
        syllableSplitter: '/juegos/separador-de-silabas',
        spellingBee: '/juegos/abeja-deletreadora',
        wordChain: '/juegos/cadena-de-palabras',
    },
    en: {
        spellTower: '/en/games/spell-tower',
        wordsRain: '/en/games/words-rain',
        wordBuilder: '/en/games/word-builder',
        wordFinder: '/en/games/word-finder',
        definitionMaster: '/en/games/definition-master',
        crossWordPuzzle: '/en/games/crossword-puzzles',
        // ES-only game: no EN page exists, route points at the ES page and is unreachable via the EN UI.
        accentFixer: '/juegos/corregidor-de-acentos',
        letterMatcher: '/en/games/letter-matcher',
        // ES-only game: no EN page exists, route points at the ES page and is unreachable via the EN UI.
        syllableSplitter: '/juegos/separador-de-silabas',
        spellingBee: '/en/games/spelling-bee',
        wordChain: '/en/games/word-chain',
    },
};

/** Locales each game is available in: the only place that says a game is ES-only. */
const GameLocales: Record<string, string[]> = {
    spellTower: ['es', 'en'],
    wordsRain: ['es', 'en'],
    wordBuilder: ['es', 'en'],
    wordFinder: ['es', 'en'],
    definitionMaster: ['es', 'en'],
    crossWordPuzzle: ['es', 'en'],
    accentFixer: ['es'],
    letterMatcher: ['es', 'en'],
    syllableSplitter: ['es'],
    spellingBee: ['es', 'en'],
    wordChain: ['es', 'en'],
};

/** A game missing from GameLocales is available in every locale. */
const isGameAvailable = (gameId: string, locale: string): boolean =>
    !GameLocales[gameId] || GameLocales[gameId].includes(locale);

export { GamesRoutes, GameLocales, isGameAvailable };
