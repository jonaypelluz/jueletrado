import { GameCopy } from '@models/interfaces';

const AccentFixerCopy: GameCopy = {
    id: 'accentFixer',
    description: {
        en: 'Tap the vowel that should carry the accent mark, or say it has none. Practise agudas, llanas and esdrújulas.',
        es: 'Pulsa la vocal que debería llevar tilde, o indica que no lleva. Repasa agudas, llanas y esdrújulas.',
    },
    gameRules: {
        en: {
            gameGoal: 'Find where the accent mark goes in as many words as you can.',
            howToPlay: [
                'Press Start: you have 90 seconds in beginner, 60 in intermediate and 45 in advanced, for up to 10 words.',
                'A word appears without its accent mark.',
                'Tap the vowel that should carry it, or "No accent mark" if it has none.',
                'Each correct answer adds a point and each mistake subtracts one. Your score never goes below zero.',
            ],
            additionalRules: [
                'After a mistake, the correct answer lights up in green.',
                'At the end you see the words you got wrong.',
            ],
            tips: [
                'Agudas take an accent mark when they end in a vowel, n or s.',
                'Llanas take one when they do not end in a vowel, n or s.',
                'Esdrújulas always carry an accent mark.',
            ],
        },
        es: {
            gameGoal: 'Acierta dónde va la tilde en el mayor número de palabras que puedas.',
            howToPlay: [
                'Pulsa Jugar: tienes 90 segundos en principiante, 60 en intermedio y 45 en avanzado, para hasta 10 palabras.',
                'Aparece una palabra sin tilde.',
                'Pulsa la vocal que debería llevarla, o «No lleva tilde» si no lleva.',
                'Cada acierto suma un punto y cada fallo resta uno. La puntuación nunca baja de cero.',
            ],
            additionalRules: [
                'Si fallas, la respuesta correcta se marca en verde.',
                'Al final verás la lista de palabras que fallaste.',
            ],
            tips: [
                'Las agudas llevan tilde si terminan en vocal, n o s.',
                'Las llanas llevan tilde si no terminan en vocal, n o s.',
                'Las esdrújulas siempre llevan tilde.',
            ],
        },
    },
};

export { AccentFixerCopy };
