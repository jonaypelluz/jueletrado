import { GameCopy } from '@models/interfaces';

const SyllableSplitterCopy: GameCopy = {
    id: 'syllableSplitter',
    description: {
        en: 'Tap the gaps between letters to split the Spanish word into syllables, then check your answer.',
        es: 'Toca los huecos entre letras para separar la palabra en sílabas y comprueba si aciertas.',
    },
    gameRules: {
        en: {
            gameGoal: 'Split as many words as possible into their correct syllables.',
            howToPlay: [
                'A word appears with its letters separated by gaps.',
                'Tap a gap to place a syllable divider; tap it again to remove it.',
                'Press "Check" to see if your split is correct, then "Next" to continue.',
                'Each correct word adds one point; mistakes do not subtract.',
            ],
            additionalRules: [
                'A round has up to 10 words and no time limit.',
            ],
            tips: [
                'A single consonant between two vowels goes with the next syllable.',
                'Ch, ll and rr are never split.',
                'An accented í or ú is split from the vowel next to it: rí-o.',
            ],
        },
        es: {
            gameGoal: 'Separa en sílabas correctamente el mayor número de palabras posible.',
            howToPlay: [
                'Aparecerá una palabra con huecos entre sus letras.',
                'Toca un hueco para poner un divisor de sílaba; vuelve a tocarlo para quitarlo.',
                'Pulsa "Comprobar" para ver si has acertado y "Siguiente" para continuar.',
                'Cada palabra bien separada suma un punto; los fallos no restan.',
            ],
            additionalRules: [
                'Cada partida tiene hasta 10 palabras y no hay límite de tiempo.',
            ],
            tips: [
                'Una consonante entre dos vocales va con la sílaba siguiente.',
                'La ch, la ll y la rr nunca se separan.',
                'La í y la ú con tilde se separan de la vocal de al lado: rí-o.',
            ],
        },
    },
};

export { SyllableSplitterCopy };
