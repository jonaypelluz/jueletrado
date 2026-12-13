import { GameCardPreConfig } from '@models/interfaces';

// Card-only config of every game (home and game lists). Descriptions and rules live in config/games/<gameId>.ts,
// routes and ES-only locales in config/gamesRoutes.ts.
const GamesCards: GameCardPreConfig[] = [
    {
        id: 'spellTower',
        imgSrc: '/images/games/spellTower.webp',
        title: {
            en: 'The Spelling Tower',
            es: 'La torre de la ortografía',
        },
        subtitle: {
            en: 'Pick the correctly spelled word to grow your tower.',
            es: 'Elige la palabra bien escrita y haz crecer tu torre.',
        },
    },
    {
        id: 'wordsRain',
        imgSrc: '/images/games/wordsRain.webp',
        title: {
            en: 'Word Rain',
            es: 'Lluvia de palabras',
        },
        subtitle: {
            en: 'Catch the correctly spelled words before they land.',
            es: 'Atrapa las palabras bien escritas antes de que caigan.',
        },
    },
    {
        id: 'wordBuilder',
        imgSrc: '/images/games/wordBuilder.webp',
        title: {
            en: 'Word Builder',
            es: 'Constructor de palabras',
        },
        subtitle: {
            en: 'Make as many words as you can from six letters.',
            es: 'Forma todas las palabras que puedas con seis letras.',
        },
    },
    {
        id: 'wordFinder',
        imgSrc: '/images/games/wordFinder.webp',
        title: {
            en: 'Word Finder',
            es: 'Buscador de palabras',
        },
        subtitle: {
            en: 'Guess the secret word with colour clues.',
            es: 'Adivina la palabra secreta con pistas de colores.',
        },
    },
    {
        id: 'definitionMaster',
        imgSrc: '/images/games/definitionMaster.webp',
        title: {
            en: 'Master of Definitions',
            es: 'Maestro de las definiciones',
        },
        subtitle: {
            en: 'Pick the right definition for each word.',
            es: 'Elige la definición correcta de cada palabra.',
        },
    },
    {
        id: 'crossWordPuzzle',
        imgSrc: '/images/games/crossWordPuzzle.webp',
        title: {
            en: 'Crossword Puzzle',
            es: 'Crucigramas',
        },
        subtitle: {
            en: 'Solve crosswords from dictionary definitions.',
            es: 'Resuelve crucigramas a partir de definiciones.',
        },
    },
    {
        id: 'accentFixer',
        imgSrc: '/images/games/accentFixer.webp',
        title: {
            en: 'Accent Fixer',
            es: 'Corregidor de acentos',
        },
        subtitle: {
            en: 'Find the vowel that takes the accent mark.',
            es: 'Encuentra la vocal que lleva la tilde.',
        },
    },
    {
        id: 'letterMatcher',
        imgSrc: '/images/games/letterMatcher.webp',
        title: {
            en: 'Letter Master',
            es: 'Maestro de letras',
        },
        subtitle: {
            en: 'Complete the word with the right letters.',
            es: 'Completa la palabra con las letras correctas.',
        },
    },
    {
        id: 'syllableSplitter',
        imgSrc: '/images/games/syllableSplitter.webp',
        title: {
            en: 'Syllable Splitter',
            es: 'Separador de sílabas',
        },
        subtitle: {
            en: 'Split the word into syllables.',
            es: 'Divide la palabra en sílabas.',
        },
    },
    {
        id: 'spellingBee',
        imgSrc: '/images/games/spellingBee.webp',
        title: {
            en: 'Spelling Bee',
            es: 'Abeja deletreadora',
        },
        subtitle: {
            en: 'Read the definition and spell the word correctly.',
            es: 'Lee la definición y escribe la palabra sin errores.',
        },
    },
    {
        id: 'wordChain',
        imgSrc: '/images/games/wordChain.webp',
        title: {
            en: 'Word Chain',
            es: 'Cadena de palabras',
        },
        subtitle: {
            en: 'Start with the last letter and keep the chain going.',
            es: 'Empieza por la última letra y no rompas la cadena.',
        },
    },
];

export { GamesCards };
