import type { Metadata } from 'next';
import { pageAlternates, pagePath } from '@config/routes';
import ogImages from '@config/ogImages.json';

// SEO copy per page and locale (spike JUE-0022, «Títulos, descripciones y H1 propuestos»). Server files only:
// importing it from a 'use client' file ships every row to the browser. See ops/docs/seo.md.

export const SITE_URL = 'https://jueletrado.com';

const OG_IMAGE = { url: '/images/og/default.png', width: 1200, height: 630 };
// A page listed in config/ogImages.json has its own card (yarn og:build); the rest share the default one.
export const ogImageOf = (pageId: string) =>
    Object.hasOwn(ogImages, pageId) ? { ...OG_IMAGE, url: `/images/og/${pageId}.jpg` } : OG_IMAGE;

const OG_LOCALES: Record<string, string> = { es: 'es_ES', en: 'en_GB' };

type SeoEntry = { title: string; description: string; h1: string };

const SeoPages: Record<string, Record<string, SeoEntry>> = {
    es: {
        home: {
            title: 'Juegos de ortografía online gratis | Jueletrado',
            description:
                'Juegos gratis para practicar la ortografía del español: tildes, b/v, g/j, sílabas, crucigramas y definiciones. Por niveles y sin registro.',
            h1: 'Juegos de ortografía para aprender a escribir bien',
        },
        games: {
            title: 'Juegos de palabras y ortografía gratis | Jueletrado',
            description:
                'Once juegos de palabras para practicar ortografía y vocabulario en español: tildes, sílabas, crucigramas, palabras encadenadas y más.',
            h1: 'Juegos de palabras y ortografía',
        },
        accentFixer: {
            title: 'Juego de tildes: agudas, llanas y esdrújulas | Jueletrado',
            description:
                'Pon la tilde donde va: elige la vocal acentuada o indica que no lleva. Practica la tilde en agudas, llanas y esdrújulas jugando.',
            h1: 'Corregidor de acentos: juego de tildes',
        },
        syllableSplitter: {
            title: 'Separar en sílabas: juego de división silábica | Jueletrado',
            description:
                'Separa palabras en sílabas tocando los huecos entre letras y comprueba al momento. Practica diptongos, hiatos y la división silábica.',
            h1: 'Separador de sílabas',
        },
        letterMatcher: {
            title: 'Ejercicios de b/v, g/j, ll/y y h: Maestro de letras',
            description:
                'Completa cada palabra eligiendo la letra correcta entre dos opciones. Ejercicios de b o v, g o j, ll o y, h y más, por niveles.',
            h1: 'Maestro de letras',
        },
        spellTower: {
            title: 'Test de ortografía: la torre de la ortografía | Jueletrado',
            description:
                'Elige la palabra bien escrita entre varias opciones y haz crecer tu torre contra el reloj. Un test de ortografía rápido con b/v, g/j, h y tildes.',
            h1: 'La torre de la ortografía',
        },
        spellingBee: {
            title: 'Abeja deletreadora: juego de deletreo y dictado',
            description:
                'Lee la definición y escribe la palabra completa, con sus tildes. Un juego de deletreo para practicar la ortografía de memoria.',
            h1: 'Abeja deletreadora',
        },
        definitionMaster: {
            title: 'Juego de definiciones: Maestro de las definiciones',
            description:
                'Elige una letra y acierta la definición de 10 palabras entre cinco opciones. Un juego de vocabulario para aprender palabras nuevas.',
            h1: 'Maestro de las definiciones',
        },
        wordFinder: {
            title: 'Adivina la palabra: Buscador de palabras | Jueletrado',
            description:
                'Adivina palabras secretas letra a letra con pistas verdes, amarillas y rojas. Hasta 10 palabras contra el reloj. Gratis y por niveles.',
            h1: 'Buscador de palabras: adivina la palabra',
        },
        crossWordPuzzle: {
            title: 'Crucigramas online gratis en español | Jueletrado',
            description:
                'Crucigramas gratis para aprender vocabulario: rellena la cuadrícula con las palabras de cada definición. Las letras erróneas se marcan al momento.',
            h1: 'Crucigramas online',
        },
        wordBuilder: {
            title: 'Formar palabras con letras: Constructor de palabras',
            description:
                'Forma todas las palabras que puedas con seis letras: cuatro consonantes y dos vocales. Sin tiempo, para ampliar tu vocabulario.',
            h1: 'Constructor de palabras',
        },
        wordsRain: {
            title: 'Lluvia de palabras: juego de ortografía rápido',
            description:
                'Atrapa las palabras bien escritas antes de que lleguen al suelo y deja caer las mal escritas. Ortografía contrarreloj, gratis.',
            h1: 'Lluvia de palabras',
        },
        wordChain: {
            title: 'Palabras encadenadas online: Cadena de palabras',
            description:
                'Juega a las palabras encadenadas: cada palabra empieza por la última letra de la anterior. Encadena todas las que puedas antes de que acabe el tiempo.',
            h1: 'Cadena de palabras: palabras encadenadas',
        },
        spellingRules: {
            title: 'Reglas de ortografía del español | Jueletrado',
            description:
                'Las reglas básicas de ortografía del español explicadas con ejemplos: acentuación, uso de letras y signos de puntuación. Y juegos para practicarlas.',
            h1: 'Reglas de ortografía',
        },
        accentuation: {
            title: 'Reglas de acentuación: cuándo llevan tilde | Jueletrado',
            description:
                'Cuándo se pone tilde: agudas, llanas, esdrújulas, diptongos, hiatos y tilde diacrítica, con ejemplos. Practícalo con el juego de tildes.',
            h1: 'Reglas de acentuación',
        },
        orthography: {
            title: 'Uso de b/v, g/j, h, ll/y: reglas ortográficas | Jueletrado',
            description:
                'Reglas de uso de las letras en español: b y v, g y j, h, ll e y, c, z, q, r y rr, mayúsculas. Con ejemplos y juegos para practicar.',
            h1: 'Reglas de uso de las letras',
        },
        // Punctuation marks, at /signos-de-puntuacion/ since JUE-0024 (the old /deletreo/ redirects there).
        spelling: {
            title: 'Signos de puntuación: reglas y ejemplos | Jueletrado',
            description:
                'Cómo usar el punto, la coma, el punto y coma, los dos puntos, las comillas y los signos de interrogación y exclamación, con ejemplos.',
            h1: 'Los signos de puntuación',
        },
        cookies: {
            title: 'Política de cookies | Jueletrado',
            description: 'Qué cookies usa Jueletrado y cómo configurarlas.',
            h1: 'Política de cookies',
        },
        privacy: {
            title: 'Política de privacidad | Jueletrado',
            description: 'Cómo trata Jueletrado tus datos.',
            h1: 'Política de privacidad',
        },
        // Metadata only: the 404 keeps its intl H1 (errorTitle), so this h1 is unused (kept to fit SeoEntry).
        notFound: {
            title: 'Página no encontrada | Jueletrado',
            description:
                'La página que buscas no existe. Vuelve a los juegos de ortografía de Jueletrado.',
            h1: '¡Ops!',
        },
    },
    // No accentFixer / syllableSplitter rows: ES-only games.
    en: {
        home: {
            title: 'Free Online Spelling Games | Jueletrado',
            description:
                'Free games to practise English spelling and vocabulary: spelling bee, crosswords, word chain, word builder and more. By level, no sign-up.',
            h1: 'Spelling games to learn to write well',
        },
        games: {
            title: 'Free Word and Spelling Games | Jueletrado',
            description:
                'Nine free word games to practise spelling and vocabulary in English: spelling bee, crosswords, word chain, word builder and more.',
            h1: 'Word and spelling games',
        },
        spellTower: {
            title: 'Spelling Test Game: The Spelling Tower | Jueletrado',
            description:
                'Pick the correctly spelled word and build your tower against the clock. A quick spelling test with commonly misspelled words.',
            h1: 'The Spelling Tower',
        },
        wordsRain: {
            title: 'Word Rain: a Fast Spelling Game | Jueletrado',
            description:
                'Tap the correctly spelled words before they land and let the misspelled ones fall. Spelling at speed, free and by level.',
            h1: 'Word Rain',
        },
        wordBuilder: {
            title: 'Make Words From Letters: Word Builder | Jueletrado',
            description:
                'Make as many words as you can from six letters: four consonants and two vowels. No timer, just vocabulary at your own pace.',
            h1: 'Word Builder',
        },
        wordFinder: {
            title: 'Guess the Word: Word Finder | Jueletrado',
            description:
                'Guess secret words letter by letter with green, yellow and red clues. Up to 10 words against the clock. Free and by level.',
            h1: 'Word Finder: guess the word',
        },
        definitionMaster: {
            title: 'Vocabulary Quiz: Master of Definitions | Jueletrado',
            description:
                'Pick a letter and match 10 words to their definitions from five options each. A vocabulary quiz to learn new words.',
            h1: 'Master of Definitions',
        },
        crossWordPuzzle: {
            title: 'Free Crossword Puzzles Online | Jueletrado',
            description:
                'Free crosswords to build your vocabulary: fill the grid with the word for each clue. Wrong letters turn red so you can fix them.',
            h1: 'Crossword puzzles',
        },
        letterMatcher: {
            title: 'Missing Letter Game: Letter Master | Jueletrado',
            description:
                'A word appears with a gap: pick the letters that complete it from two options. Practise letters and sounds that are easy to mix up.',
            h1: 'Letter Master',
        },
        spellingBee: {
            title: 'Spelling Bee Practice Online | Jueletrado',
            description:
                'Read a definition and type the whole word from memory. Free online spelling bee practice, no multiple choice.',
            h1: 'Spelling Bee practice',
        },
        wordChain: {
            title: 'Word Chain Game: Last Letter Word Game | Jueletrado',
            description:
                'Each word must start with the last letter of the previous one. Chain as many words as you can before the clock runs out.',
            h1: 'Word Chain',
        },
        spellingRules: {
            title: 'Spanish Spelling Rules in English | Jueletrado',
            description:
                'The basic rules of Spanish spelling explained in English with examples: written accents, letters and punctuation marks.',
            h1: 'Spanish spelling rules',
        },
        accentuation: {
            title: 'Spanish Accent Rules: When to Write an Accent',
            description:
                'When Spanish words take a written accent: stress on the last, second-to-last or third-to-last syllable, diphthongs, hiatus and diacritic accents.',
            h1: 'Spanish accent rules',
        },
        orthography: {
            title: 'Spanish Letter Rules: B/V, G/J, H, LL/Y | Jueletrado',
            description:
                'How to use the letters in Spanish: b and v, g and j, h, ll and y, c, z, q, r and rr, capital letters. With examples.',
            h1: 'Spanish letter rules',
        },
        // Punctuation marks, at /punctuation/ since JUE-0024 (the old /spelling/ redirects there).
        spelling: {
            title: 'Spanish Punctuation Marks: Rules and Examples',
            description:
                'How to use Spanish punctuation: full stop, comma, semicolon, colon, quotation marks and the opening ¿ and ¡.',
            h1: 'Punctuation marks',
        },
        cookies: {
            title: 'Cookies Policy | Jueletrado',
            description: 'Which cookies Jueletrado uses and how to change your choice.',
            h1: 'Cookies Policy',
        },
        privacy: {
            title: 'Privacy Policy | Jueletrado',
            description: 'How Jueletrado handles your data.',
            h1: 'Privacy Policy',
        },
    },
};

export const getSeo = (pageId: string, locale: string): SeoEntry => {
    const entry = SeoPages[locale]?.[pageId];
    if (!entry) throw new Error(`No SEO entry for ${pageId} (${locale})`);
    return entry;
};

// What each game teaches, the JSON-LD `teaches` of its page (config/JsonLd.ts, JUE-0028). No en row for an ES-only game.
const Teaches: Record<string, Record<string, string>> = {
    es: {
        accentFixer: 'Reglas de acentuación del español: tilde en agudas, llanas y esdrújulas',
        syllableSplitter: 'División silábica del español: diptongos, hiatos y grupos consonánticos',
        letterMatcher: 'Uso de las letras que se confunden en español: b/v, g/j, ll/y, h, z/s y c/s',
        spellTower: 'Reconocer la grafía correcta de palabras con b/v, g/j, ll/y, h y tilde',
        spellingBee: 'Escribir palabras completas a partir de su definición, con tildes y diéresis',
        definitionMaster: 'Vocabulario del español: reconocer la definición correcta de cada palabra',
        wordFinder: 'Vocabulario del español: adivinar palabras letra a letra con pistas de colores',
        crossWordPuzzle: 'Vocabulario del español: escribir la palabra de cada definición',
        wordBuilder: 'Vocabulario del español: formar palabras con un conjunto de letras',
        wordsRain: 'Distinguir rápidamente palabras bien y mal escritas en español',
        wordChain: 'Vocabulario del español: palabras encadenadas bien escritas, con sus tildes',
    },
    en: {
        spellTower: 'English spelling: spotting the correct spelling of commonly misspelled words',
        wordsRain: 'English spelling: telling correctly and incorrectly spelled words apart at speed',
        wordBuilder: 'English vocabulary: making words from a set of letters',
        wordFinder: 'English vocabulary and spelling: guessing words letter by letter',
        definitionMaster: 'English vocabulary: matching words to their definitions',
        crossWordPuzzle: 'English vocabulary: writing the word for each dictionary definition',
        letterMatcher:
            'English spelling of commonly confused letters: ie/ei, -ible/-able, -ence/-ance, ph/f and double consonants',
        spellingBee: 'English spelling: writing whole words from memory from their definition',
        wordChain: 'English vocabulary: chaining correctly spelled words by their last letter',
    },
};

export const getTeaches = (gameId: string, locale: string): string => {
    const teaches = Teaches[locale]?.[gameId];
    if (!teaches) throw new Error(`No teaches entry for ${gameId} (${locale})`);
    return teaches;
};

/**
 * Full metadata of an indexable page: every field set, since Next merges metadata shallowly per segment and a
 * missing one would inherit the layout's. An ES-only page (its en route is the es one) gets no `en` alternate.
 */
export const buildPageMetadata = (pageId: string, locale: string): Metadata => {
    const { title, description } = getSeo(pageId, locale);
    const url = pagePath(pageId, locale);
    const image = ogImageOf(pageId);

    return {
        title,
        description,
        alternates: { canonical: url, languages: pageAlternates(pageId) },
        openGraph: {
            type: 'website',
            siteName: 'Jueletrado',
            locale: OG_LOCALES[locale],
            url,
            title,
            description,
            images: [image],
        },
        twitter: { card: 'summary_large_image', title, description, images: [image.url] },
    };
};
