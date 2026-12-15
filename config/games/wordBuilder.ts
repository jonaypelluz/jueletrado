import { GameCopy } from '@models/interfaces';

const WordBuilderCopy: GameCopy = {
    id: 'wordBuilder',
    description: {
        en: 'Combine four consonants and two vowels into dictionary words. No timer: grow your vocabulary at your own pace.',
        es: 'Combina cuatro consonantes y dos vocales para formar palabras del diccionario. Sin tiempo: amplía tu vocabulario.',
    },
    gameRules: {
        en: {
            gameGoal: 'Find every word you can make with your six letters.',
            howToPlay: [
                'Press Start to get six letters in a circle. The number in the middle shows how many words are left to find.',
                'Tap letters to build a word. You can use each letter as many times as you like.',
                'Delete removes the last letter, Clear empties the word and Check word tests it.',
                'Any valid word you find is added to the list; the number only goes down for words of your level.',
            ],
            additionalRules: [
                'Words must have at least two letters.',
                'There is no time limit and no end: press Generate other letters for a new set.',
            ],
            tips: [
                'Start with short two- and three-letter words, then make them longer.',
                'Try changing one letter of a word you have already found.',
            ],
        },
        es: {
            gameGoal: 'Encuentra todas las palabras que puedas formar con tus seis letras.',
            howToPlay: [
                'Pulsa Jugar para recibir seis letras en círculo. El número del centro indica cuántas palabras quedan por encontrar.',
                'Pulsa letras para formar una palabra. Puedes usar cada letra tantas veces como quieras.',
                'Borrar quita la última letra, Limpiar vacía la palabra y Comprobar palabra la valida.',
                'Cualquier palabra válida que encuentres se añade a la lista; el número solo baja con las de tu nivel.',
            ],
            additionalRules: [
                'Las palabras deben tener al menos dos letras.',
                'No hace falta escribir la tilde: si la palabra existe con tilde, se acepta.',
                'No hay tiempo ni final: pulsa Generar otras letras para cambiar de letras.',
            ],
            tips: [
                'Empieza por palabras cortas de dos o tres letras y luego alárgalas.',
                'Prueba a cambiar una sola letra de una palabra que ya hayas encontrado.',
            ],
        },
    },
};

export { WordBuilderCopy };
