// «Sobre este juego» / "About this game" texts, related games and the rule pages' practice links (JUE-0025).
// Server-only, like config/Seo.ts: import it only from server files so the texts stay out of the client bundle.
// Never name «Wordle».

type Locale = 'es' | 'en';

interface GameAboutEntry {
    text: string;
    related: string[];
}

const GameAbout: Record<Locale, Record<string, GameAboutEntry>> = {
    es: {
        accentFixer: {
            text: 'El Corregidor de acentos es un juego de tildes para practicar la acentuación del español. Aparece una palabra escrita sin tilde y tienes que pulsar la vocal que debería llevarla, o «No lleva tilde» si no la necesita. Así, «camion» se convierte en «camión», aguda terminada en n; «arbol» pasa a «árbol», llana terminada en l, y «rapido» a «rápido», porque las esdrújulas siempre llevan tilde. En cambio, «examen» es llana terminada en n y no lleva. La mayoría de las palabras de cada partida llevan tilde, aunque suele haber alguna que no, así que piensa dónde va la tilde antes de pulsar. Tienes 90 segundos en Principiante, 60 en Intermedio y 45 en Avanzado, y hasta 10 palabras: cada acierto suma un punto y cada fallo resta uno, sin bajar de cero. Si fallas, la respuesta correcta se marca en verde y, al final, verás la lista de palabras que fallaste. Son ejercicios de acentuación online para repasar agudas, llanas y esdrújulas en poco tiempo. En Principiante salen palabras cortas y frecuentes; en Intermedio y Avanzado, palabras más largas y menos habituales.',
            related: ['syllableSplitter', 'spellTower', 'letterMatcher'],
        },
        syllableSplitter: {
            text: 'El Separador de sílabas es un juego para separar en sílabas palabras del español sin prisas. Cada palabra aparece con huecos entre sus letras: toca un hueco para poner un divisor, vuelve a tocarlo para quitarlo y pulsa Comprobar cuando lo tengas. Aquí entran los casos que más dudas dan en la división silábica: el diptongo, que no se separa («cie-lo»); el hiato, que sí («po-e-ta», «pa-ís»), y los grupos consonánticos como bl o br, que van juntos con la vocal siguiente («ha-blar», «ca-bra»). Recuerda también que la ch, la ll y la rr nunca se separan («pe-rro», «ca-lle»). Cada partida tiene hasta 10 palabras y no hay límite de tiempo; cada palabra bien separada suma un punto y los fallos no restan. Funciona como juego de sílabas y como ejercicios de división silábica para repasar en casa o en clase. En Principiante las palabras tienen entre 4 y 6 letras; en Intermedio, entre 5 y 8, y en Avanzado, entre 6 y 12.',
            related: ['accentFixer', 'spellingBee', 'wordBuilder'],
        },
        letterMatcher: {
            text: 'Maestro de letras reúne ejercicios de b y v, de g y j y de ll o y, además de la h y otras letras que se confunden al escribir. Aparece una palabra con un hueco y dos opciones, y tienes que pulsar la que la completa: «ca_eza» se completa con b; «mu_er», con j; «_uvia», con ll, y en «a_ora» falta una h, aunque no suene. La opción «(nada)» significa que no falta ninguna letra. El hueco puede ser de una letra o de varias, como ll, rr o gu, y también hay dudas de z y s o de c y s. Son ejercicios para completar palabras con la letra que falta, sin trampas: la opción incorrecta nunca forma otra palabra real. Tienes 90 segundos en Principiante, 60 en Intermedio y 45 en Avanzado, y hasta 10 palabras; cada acierto suma un punto y cada fallo resta uno, sin bajar de cero. Al final verás las palabras que fallaste y cómo se escriben. En Principiante salen palabras cortas y frecuentes; en Intermedio y Avanzado, más largas y menos habituales.',
            related: ['spellTower', 'wordsRain', 'accentFixer'],
        },
        spellTower: {
            text: 'La torre de la ortografía es un test de ortografía contra el reloj. En cada ronda aparece la palabra bien escrita, normalmente junto a una o dos versiones mal escritas: elige la palabra bien escrita y suma un bloque a tu torre. Entre «viaje», «biaje» y «viage» solo vale la primera; entre «hermano» y «ermano», la que lleva h. Las versiones erróneas cambian letras que se confunden con facilidad, como b y v, g y j, ll e y, la h o la tilde, y nunca son palabras reales. Tienes 45 segundos en Principiante, 30 en Intermedio y 22 en Avanzado, y hasta 15 palabras. Cada acierto suma un bloque y cada fallo lo quita, aunque la torre nunca baja de cero; si fallas, la palabra correcta se marca en verde. Al terminar verás las palabras que fallaste, para repasar las palabras con b/v, g/j y h que más te cuestan. Lee la palabra entera antes de pulsar: el error suele estar en una sola letra. El nivel decide qué palabras salen: en Principiante, las más frecuentes; en Intermedio y Avanzado, otras menos habituales.',
            related: ['wordsRain', 'letterMatcher', 'accentFixer'],
        },
        spellingBee: {
            text: 'Abeja deletreadora es un juego de deletreo en el que escribes la palabra entera a partir de su definición, sin opciones entre las que elegir. Para cada palabra ves la definición, el tipo de palabra (nombre, verbo, adjetivo…) y cuántas letras tiene: si la definición habla de la turbación que sientes por una falta cometida y la palabra tiene nueve letras, escribe «vergüenza», con su diéresis. Tienes 3 intentos por palabra: 3 puntos si aciertas al primero, 2 al segundo y 1 al tercero. Cada fallo te da una pista, primero la letra inicial y luego la final, y al tercer fallo se muestra la palabra. Si solo te equivocas en las tildes o la diéresis, tienes un reintento gratis por palabra. Cada partida tiene 5 palabras de al menos 4 letras, hasta 15 puntos. Escribir palabras por su definición, sin ver cómo se escriben, es una buena manera de practicar ortografía de memoria. En Principiante las definiciones usan la acepción principal de cada palabra; en Intermedio y Avanzado pueden salir acepciones menos conocidas.',
            related: ['definitionMaster', 'crossWordPuzzle', 'letterMatcher'],
        },
        definitionMaster: {
            text: 'Maestro de las definiciones es un juego de definiciones para aprender palabras nuevas y comprobar si conoces bien las que ya usas. Primero eliges una letra; después salen 10 palabras que empiezan por ella, una a una, y para cada una tienes que pulsar su definición correcta entre cinco opciones. Si sale «reloj», por ejemplo, tendrás que reconocer el instrumento que sirve para medir el tiempo entre otras cuatro definiciones. Si aciertas, la opción se marca en azul y sumas un punto; si fallas, tu opción se marca en rojo con la palabra a la que pertenece, y la correcta en azul. Fallar no resta puntos. Las opciones incorrectas son definiciones de las otras palabras de la partida, así que lo que ves en una ronda te sirve en las siguientes. Al acabar verás tu puntuación y podrás elegir otra letra: cualquiera de la A a la Z salvo las que tienen pocas palabras en tu nivel, como la X. Es un juego de vocabulario que cambia con el nivel: en Principiante se usa la acepción principal de cada palabra; en Intermedio y Avanzado entran también acepciones secundarias, más difíciles de reconocer.',
            related: ['crossWordPuzzle', 'spellingBee', 'wordFinder'],
        },
        wordFinder: {
            text: 'Buscador de palabras es un juego de adivina la palabra: descubre la palabra secreta letra a letra con pistas de colores. Verás una casilla por cada letra; escribe una palabra y, al rellenar la última casilla, se comprueba sola. Verde significa letra en su sitio; amarillo, que la letra está en la palabra pero en otra posición, y rojo, que no está. Si la palabra secreta es «gato» y escribes «pato», la a, la t y la o salen en verde y la p en rojo: solo te falta la primera letra. Las letras verdes se mantienen en el siguiente intento, y tienes tantos intentos como letras tiene la palabra. No hace falta escribir tildes y las letras pueden repetirse. Tienes 4 min 30 s en Principiante, 3 min en Intermedio y 2 min 15 s en Avanzado para adivinar hasta 10 palabras, y la partida termina cuando se acaba el tiempo, aunque te queden intentos. Es un juego de palabras con pistas de colores que cambia con el nivel: en Principiante las palabras tienen 3 o 4 letras; en Intermedio, de 4 a 6, y en Avanzado, de 6 a 9.',
            related: ['wordBuilder', 'wordChain', 'definitionMaster'],
        },
        crossWordPuzzle: {
            text: 'Estos crucigramas online gratis en español se generan de nuevo cada vez que pulsas Jugar, a partir de definiciones de diccionario. Cada definición de la lista tiene un color, y su palabra usa ese mismo color en la cuadrícula. Escribe una letra en cada casilla: si es incorrecta, se marca en rojo al momento, así que puedes corregirla sobre la marcha. Al completar una palabra, su definición se tacha, y el crucigrama está resuelto cuando todas las casillas son correctas. Para empezar, la primera letra de una palabra ya viene puesta, y las casillas grises son las que comparten dos palabras: úsalas para resolver las definiciones difíciles con las letras de las fáciles. Las palabras se escriben sin tildes. El nivel decide el tamaño: en Principiante el crucigrama tiene 4 palabras, ideal si buscas crucigramas fáciles; en Intermedio, 6, y en Avanzado, 8; a partir de Intermedio entran acepciones menos conocidas. Son crucigramas para aprender vocabulario mientras juegas, sin prisa y sin límite de tiempo.',
            related: ['definitionMaster', 'spellingBee', 'wordFinder'],
        },
        wordBuilder: {
            text: 'Constructor de palabras es un juego para formar palabras con letras: recibes cuatro consonantes y dos vocales en círculo y tienes que encontrar todas las palabras del diccionario que se pueden escribir con ellas. Puedes usar cada letra tantas veces como quieras, y las palabras deben tener al menos dos letras. Con s, l, m, t, a y o, por ejemplo, salen «sol», «mal», «ola», «lata», «toma» o «salto». El número del centro indica cuántas palabras de tu nivel quedan por encontrar y baja con cada una. Borrar quita la última letra, Limpiar vacía la palabra y Comprobar palabra la valida. No hace falta escribir la tilde: si la palabra existe con tilde, se acepta. Es un juego de vocabulario sin tiempo ni final, así que puedes jugar a tu ritmo y pulsar Generar otras letras cuando quieras un juego nuevo. El nivel elige las palabras que hay que encontrar: en Principiante, las más frecuentes; en Avanzado, todas. Cualquier otra palabra válida también se añade a la lista. Empieza por palabras cortas y prueba a cambiar una sola letra de las que ya tengas.',
            related: ['wordFinder', 'wordChain', 'crossWordPuzzle'],
        },
        wordsRain: {
            text: 'Lluvia de palabras es un juego de ortografía rápido: desde arriba caen palabras bien y mal escritas, y tienes que pulsar las bien escritas antes de que lleguen al suelo. Las mal escritas puedes dejarlas caer sin problema. Si ves caer «hermano», púlsala; si cae «ermano», déjala pasar. Pulsar una palabra mal escrita te quita una vida, y dejar que una bien escrita llegue al suelo, también: tienes 15 vidas. Las palabras que pulsas bien desaparecen, pero no suman puntos; se trata de aguantar. Cada 10 segundos subes de nivel y las palabras caen más rápido; cada 5 niveles, además, aparecen más a menudo. Es ortografía contrarreloj para distinguir palabras bien o mal escritas de un vistazo, con errores en letras como b y v, g y j, la h o la tilde. Al terminar verás qué palabras pulsaste mal o dejaste caer. El nivel de palabras que elijas (Principiante, Intermedio o Avanzado) decide si caen palabras frecuentes o menos habituales.',
            related: ['spellTower', 'letterMatcher', 'accentFixer'],
        },
        wordChain: {
            text: 'Cadena de palabras es el clásico juego de palabras encadenadas: cada palabra tiene que empezar por la última letra de la anterior. El juego te da la primera, por ejemplo «casa», y tú sigues con «árbol», «limón», «nube»… Escribe la palabra y pulsa Encadenar: cada palabra aceptada suma un punto. Las palabras deben tener al menos 3 letras y estar bien escritas, con sus tildes, y no puedes repetir ninguna, tampoco la primera. Para la letra de enlace las tildes no cuentan (á vale como a), pero la ñ es una letra distinta de la n. Tampoco se aceptan palabras que terminan en una letra por la que casi no empieza ninguna palabra. Una palabra rechazada no resta puntos, pero el reloj sigue corriendo. El nivel marca el ritmo: tienes 30 segundos por palabra en Principiante, 20 en Intermedio y 15 en Avanzado, y el reloj se reinicia con cada palabra aceptada. Tu mejor puntuación se guarda para cada nivel, así que puedes encadenar palabras por la última letra e intentar superarte.',
            related: ['wordBuilder', 'wordFinder', 'crossWordPuzzle'],
        },
    },
    en: {
        letterMatcher: {
            text: 'Letter Master is a missing letter game for the English spellings that trip people up. A word appears with a gap and two options, and you tap the one that completes it: does field take ie or ei, does visible end in -ible or -able, does silence end in -ence or -ance? The gap can be one letter or several, and it covers commonly confused letters such as ie and ei, ph and f, ck and k, double and single consonants, and endings like -ant and -ent. The wrong option never makes another real word, so there is always one clear answer when you fill in the missing letter. You have 90 seconds in Beginner, 60 in Intermediate and 45 in Advanced, for up to 10 words. Each correct answer adds a point and each mistake subtracts one, and your score never goes below zero. At the end you see the words you got wrong and their correct spelling. In Beginner the words are short and common; in Intermediate and Advanced they get longer and less frequent.',
            related: ['spellTower', 'wordsRain', 'spellingBee'],
        },
        spellTower: {
            text: 'The Spelling Tower is a spelling test game against the clock. Each round shows the correctly spelled word, usually next to one or two misspelled versions: choose the correct spelling to add a block to your tower. Is it necessary or necesary? Believe or beleive? The misspelled versions swap letters that are easy to confuse, such as ie and ei, double and single consonants or -able and -ible, and they are never real words. You have 45 seconds in Beginner, 30 in Intermediate and 22 in Advanced, for up to 15 words. Each right answer adds a block and each wrong one removes a block, although the tower never drops below zero; after a miss, the correct word lights up in green. When the game ends you see the words you got wrong, which makes it a handy commonly misspelled words quiz to come back to. Read the whole word before tapping: the mistake is often a single letter. The level sets the words: the most common ones in Beginner, less frequent ones in Intermediate and Advanced.',
            related: ['wordsRain', 'letterMatcher', 'spellingBee'],
        },
        spellingBee: {
            text: 'Spelling Bee gives you spelling bee practice without multiple choice: you read a definition and type the whole word from memory. For each word you see the definition, the word type (noun, verb, adjective…) and how many letters it has, so if the clue describes the beat of sounds in speech or music and the word has six letters, you need to spell rhythm. You have 3 attempts: 3 points on the first, 2 on the second and 1 on the third. Each miss gives you a hint, first the initial letter and then the last one, and after the third miss the word is shown. A game has 5 words of at least four letters, for up to 15 points. Typing the answer instead of picking it is what makes this online spelling bee useful: you have to spell the word from its definition, letter by letter. Use the word type to tell nouns, verbs and adjectives apart. In Beginner the clues use the main sense of each word; in Intermediate and Advanced, less familiar senses can appear.',
            related: ['definitionMaster', 'crossWordPuzzle', 'letterMatcher'],
        },
        definitionMaster: {
            text: 'Master of Definitions is a vocabulary quiz that starts with a letter of your choice. Pick a letter and you get 10 words beginning with it, one at a time; for each word, tap its correct definition among five options. If the word is compass, for example, you need to spot the instrument that shows which way is north among four other definitions. A right answer turns blue and scores a point; a wrong one turns red and shows which word it belongs to, while the correct one turns blue. Wrong answers do not subtract points. The wrong options are definitions of the other words in the round, so this definition game rewards attention: what you see on one word helps with the next ones. After 10 words you see your score and can choose another letter; letters with too few words at your level, such as X, are not available. In Beginner each word comes with its main sense; in Intermediate and Advanced, secondary senses come in, and they are harder to recognise.',
            related: ['crossWordPuzzle', 'spellingBee', 'wordFinder'],
        },
        wordFinder: {
            text: 'Word Finder is a guess the word game played letter by letter with colour clues. You see one box for each letter of the secret word; type a word and it is checked as soon as you fill the last box. Green means right letter, right place; yellow means the letter is in the word but somewhere else; red means it is not in the word. If the secret word is lamp and you type camp, the a, m and p turn green and the c turns red, so only the first letter is left. Green letters stay in place for your next attempt, and you get as many attempts as the word has letters. Letters can repeat in the secret word. You have 4 min 30 s in Beginner, 3 min in Intermediate and 2 min 15 s in Advanced to guess up to 10 words, and the game ends when time runs out, even if you still have attempts left. This word guessing game with colour clues changes with the level: Beginner words have 3 or 4 letters, Intermediate words 4 to 6 and Advanced words 6 to 9.',
            related: ['wordBuilder', 'wordChain', 'definitionMaster'],
        },
        crossWordPuzzle: {
            text: 'These free crossword puzzles online are generated from dictionary definitions every time you press Start, so each game gives you a new grid. Each definition in the list has a colour, and its word uses the same colour in the grid. Type one letter per square: a wrong letter turns red straight away, so you can fix it as you go. When a word is complete, its definition is crossed out, and the crossword is done when every square is correct. To get you started, the first letter of one word is already filled in, and grey squares are shared by two words: use the crossing letters of the easy definitions to solve the hard ones. The level sets the size: Beginner gives you an easy crossword with 4 words, Intermediate has 6 and Advanced has 8, and from Intermediate on less familiar senses appear. It works as a vocabulary crossword with no timer, so you can take your time over every clue.',
            related: ['definitionMaster', 'spellingBee', 'wordFinder'],
        },
        wordBuilder: {
            text: 'Word Builder lets you make words from letters at your own pace: you get four consonants and two vowels in a circle and look for every dictionary word you can spell with them. You can use each letter as many times as you like, and words need at least two letters. With r, t, s, p, a and e, for instance, you can make tea, rate, paste, repeat or even street. The number in the middle shows how many words of your level are left to find and goes down with each one. Delete removes the last letter, Clear empties the word and Check word tests it. There is no time limit and no end, so this word maker game is a calm way to grow your vocabulary; press Generate other letters whenever you want a new set. The level picks the words to find: the most common ones in Beginner, every word in Advanced. Any other valid word is still added to your list. Start with short two- and three-letter words, then try changing one letter of a word you have already found.',
            related: ['wordFinder', 'wordChain', 'definitionMaster'],
        },
        wordsRain: {
            text: 'Word Rain is a fast spelling game: correctly and incorrectly spelled words fall from the top of the screen, and you tap the correct ones before they hit the ground. Misspelled words can fall safely. If friend comes down, tap it; if freind comes down, let it go. Tapping a misspelled word costs a life, and so does letting a correctly spelled word reach the ground: you have 15 lives. Correct words disappear when you tap them but do not score points; the aim is to last as long as you can. Every 10 seconds the level goes up and words fall faster, and every 5 levels they also appear more often. It is a spelling speed game that trains you to spot the wrong letter at a glance, from ie and ei to double consonants. When you lose your last life you see the words you tapped wrongly or let fall. The word level you choose (Beginner, Intermediate or Advanced) decides whether common or less frequent words fall.',
            related: ['spellTower', 'letterMatcher', 'spellingBee'],
        },
        wordChain: {
            text: 'Word Chain is a word chain game where each word must start with the last letter of the previous one. The game gives you a first word, say apple, and you keep going: eagle, elephant, tiger… Type each word and press Chain: every accepted word is one point. Words need at least three letters, must be spelled correctly and cannot be repeated, not even the first one. Words ending in a letter that almost no word starts with are not accepted. A rejected word costs nothing, but the clock keeps running. The level sets the pace: you have 30 seconds per word in Beginner, 20 in Intermediate and 15 in Advanced, and the clock restarts with every accepted word. When the time runs out, the game ends. Your best score is saved for each level, so this last letter word game is also a race against your own record. Think of your next word while you type: the clock does not stop.',
            related: ['wordBuilder', 'wordFinder', 'crossWordPuzzle'],
        },
    },
};

const HomeAbout: Record<Locale, string> = {
    es: 'Jueletrado reúne juegos de ortografía para aprender a escribir bien en español jugando: tildes, b y v, g y j, la h, la separación en sílabas, crucigramas, definiciones y palabras encadenadas, en once juegos distintos. Están pensados para quien quiera practicar ortografía online, desde estudiantes hasta adultos que quieren repasar, y sirven también como actividad en clase. Antes de jugar eliges uno de los tres niveles, Principiante, Intermedio o Avanzado: en la mayoría de los juegos, cuanto más alto es el nivel, menos habituales son las palabras o más difíciles las definiciones. Junto a los juegos tienes las reglas de ortografía para resolver dudas. Todo es gratis y sin registro: eliges un nivel, un juego y empiezas. Si quieres practicar en inglés, también hay nueve juegos de ortografía y vocabulario en inglés.',
    en: 'Jueletrado brings together spelling games for anyone who wants to practise English spelling and vocabulary: a spelling bee, crosswords, a word chain, a word builder, a guess the word game and more, nine games in all. They work as spelling practice for adults as much as for students, with short games that fit into a break. Before you play, you choose one of three levels, Beginner, Intermediate or Advanced: in most games, the higher the level, the less common the words or the harder the clues. These free online spelling games need no sign-up: choose a level, pick a game and start playing in your browser. If you are learning Spanish, the site also has eleven Spanish games and a guide to Spanish spelling rules.',
};

// Games linked from each spelling rule page («Practica con…» / "Practise with…"), by ContentRoutes id. The English
// rule pages explain Spanish spelling, so they link to the Spanish games.
// `general`: no game practises the page's own rule (punctuation), so the heading says «Practica tu ortografía con…».
const RulePractice: Record<Locale, Record<string, { locale: Locale; games: string[]; general?: boolean }>> = {
    es: {
        spellingRules: { locale: 'es', games: ['accentFixer', 'letterMatcher', 'spellTower'] },
        accentuation: { locale: 'es', games: ['accentFixer', 'syllableSplitter'] },
        orthography: { locale: 'es', games: ['letterMatcher', 'spellTower', 'wordsRain'] },
        spelling: { locale: 'es', games: ['spellingBee', 'crossWordPuzzle'], general: true },
    },
    en: {
        spellingRules: { locale: 'es', games: ['accentFixer', 'letterMatcher', 'spellTower'] },
        accentuation: { locale: 'es', games: ['accentFixer', 'syllableSplitter'] },
        orthography: { locale: 'es', games: ['letterMatcher', 'spellTower', 'wordsRain'] },
        spelling: { locale: 'es', games: ['spellingBee', 'crossWordPuzzle'], general: true },
    },
};

const getGameAbout = (gameId: string, locale: Locale): GameAboutEntry => {
    const entry = GameAbout[locale][gameId];
    if (!entry) throw new Error(`No about text for ${gameId} (${locale})`);
    return entry;
};

const getRulePractice = (ruleId: string, locale: Locale) => {
    const entry = RulePractice[locale][ruleId];
    if (!entry) throw new Error(`No practice games for ${ruleId} (${locale})`);
    return entry;
};

export { GameAbout, HomeAbout, RulePractice, getGameAbout, getRulePractice };
export type { Locale as AboutLocale };
