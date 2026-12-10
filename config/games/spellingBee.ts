import { GameCopy } from '@models/interfaces';

const SpellingBeeCopy: GameCopy = {
    id: 'spellingBee',
    description: {
        en: 'Read a definition and type the whole word from memory. Practise spelling without multiple choice.',
        es: 'Te damos una definición y tú escribes la palabra completa, con sus tildes. Practica la ortografía de memoria.',
    },
    gameRules: {
        en: {
            gameGoal: 'Spell all 5 words correctly to score up to 15 points.',
            howToPlay: [
                'Read the definition, the word type and how many letters the word has.',
                'Type the word and press Check word or Enter.',
                'You have 3 attempts: 3 points on the first, 2 on the second, 1 on the third.',
                'Each miss gives you a hint: first the initial letter, then the last one. After the third miss the word is shown.',
            ],
            additionalRules: [
                'If only the accent marks are wrong, you get one free retry per word.',
            ],
            tips: [
                'Use the word type to tell nouns, verbs and adjectives apart.',
            ],
        },
        es: {
            gameGoal: 'Escribe correctamente las 5 palabras para conseguir hasta 15 puntos.',
            howToPlay: [
                'Lee la definición, el tipo de palabra y cuántas letras tiene.',
                'Escribe la palabra y pulsa Comprobar palabra o Intro.',
                'Tienes 3 intentos: 3 puntos al primero, 2 al segundo, 1 al tercero.',
                'Cada fallo te da una pista: primero la letra inicial, luego la final. Al tercer fallo se muestra la palabra.',
            ],
            additionalRules: [
                'Si solo te equivocas en las tildes o la diéresis, tienes un reintento gratis por palabra.',
            ],
            tips: [
                'Fíjate en el tipo de palabra: te ayuda a saber si es nombre, verbo o adjetivo.',
            ],
        },
    },
};

export { SpellingBeeCopy };
