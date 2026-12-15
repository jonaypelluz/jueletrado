import { GameCopy } from '@models/interfaces';

const SpellTowerCopy: GameCopy = {
    id: 'spellTower',
    description: {
        en: 'Pick the correctly spelled word from the options to add a block to your tower. Practise tricky spellings.',
        es: 'Elige la palabra bien escrita entre las opciones y suma un bloque a tu torre. Practica b/v, g/j, h, ll/y y tildes.',
    },
    gameRules: {
        en: {
            gameGoal: 'Build the tallest tower you can before the time runs out.',
            howToPlay: [
                'Press Start: you have 45 seconds in beginner, 30 in intermediate and 22 in advanced, for up to 15 words.',
                'Each round shows the correct word, usually next to one or two misspelled versions.',
                'Tap the correctly spelled word to add a block to your tower.',
                'A wrong tap removes a block and the correct word lights up in green.',
            ],
            additionalRules: [
                'The tower never drops below zero blocks.',
                'The game ends when time runs out or after the 15th word. You then see the words you got wrong.',
                'Misspelled versions swap letters that are easy to confuse and are never real words.',
            ],
            tips: [
                'Read the whole word before tapping: the mistake is often a single letter.',
                'Every miss costs a block, so a careful answer beats a fast wrong one.',
            ],
        },
        es: {
            gameGoal: 'Construye la torre más alta que puedas antes de que acabe el tiempo.',
            howToPlay: [
                'Pulsa Jugar: tienes 45 segundos en principiante, 30 en intermedio y 22 en avanzado, para hasta 15 palabras.',
                'En cada ronda aparece la palabra bien escrita, normalmente junto a una o dos versiones mal escritas.',
                'Pulsa la palabra bien escrita para sumar un bloque a tu torre.',
                'Si fallas, pierdes un bloque y la palabra correcta se marca en verde.',
            ],
            additionalRules: [
                'La torre nunca baja de cero bloques.',
                'La partida acaba al agotarse el tiempo o tras la palabra 15. Después verás las palabras que fallaste.',
                'Las versiones mal escritas cambian letras que se confunden con facilidad o la tilde, y nunca son palabras reales.',
            ],
            tips: [
                'Lee la palabra entera antes de pulsar: el error suele estar en una sola letra.',
                'Cada fallo cuesta un bloque: acertar con calma vale más que fallar rápido.',
            ],
        },
    },
};

export { SpellTowerCopy };
