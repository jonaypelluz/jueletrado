import { GameCopy } from '@models/interfaces';

const LetterMatcherCopy: GameCopy = {
    id: 'letterMatcher',
    description: {
        en: 'A word appears with a gap: pick the letters that complete it from two options. Practise sounds that are easy to mix up.',
        es: 'Aparece una palabra con un hueco: elige entre dos opciones la que la completa. Practica b/v, g/j, h, ll/y y más.',
    },
    gameRules: {
        en: {
            gameGoal: 'Complete as many words correctly as you can before the time runs out.',
            howToPlay: [
                'Press Start: you have 90 seconds in beginner, 60 in intermediate and 45 in advanced, for up to 10 words.',
                'A word appears with a gap and two options.',
                'Tap the option that completes it. "(nothing)" means no letter is missing.',
                'Each correct answer adds a point and each mistake subtracts one. Your score never goes below zero.',
            ],
            additionalRules: [
                'The gap can be one letter or several.',
                'At the end you see the words you got wrong and their correct spelling.',
            ],
            tips: [
                'Think of words in the same family: they keep the same tricky letters.',
            ],
        },
        es: {
            gameGoal: 'Completa bien el mayor número de palabras antes de que acabe el tiempo.',
            howToPlay: [
                'Pulsa Jugar: tienes 90 segundos en principiante, 60 en intermedio y 45 en avanzado, para hasta 10 palabras.',
                'Aparece una palabra con un hueco y dos opciones.',
                'Pulsa la opción que la completa. «(nada)» significa que no falta ninguna letra.',
                'Cada acierto suma un punto y cada fallo resta uno. La puntuación nunca baja de cero.',
            ],
            additionalRules: [
                'El hueco puede ser de una letra o de varias, como ll, rr o gu.',
                'Al final verás las palabras que fallaste y cómo se escriben.',
            ],
            tips: [
                'Piensa en palabras de la misma familia: si «haber» lleva h, «habrá» también.',
            ],
        },
    },
};

export { LetterMatcherCopy };
