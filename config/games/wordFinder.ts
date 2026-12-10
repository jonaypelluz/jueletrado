import { GameCopy } from '@models/interfaces';

const WordFinderCopy: GameCopy = {
    id: 'wordFinder',
    description: {
        en: 'Guess secret words letter by letter with green, yellow and red clues. You have 3 minutes for up to 10 words.',
        es: 'Adivina palabras secretas letra a letra con pistas verdes, amarillas y rojas. Tienes 3 minutos para hasta 10 palabras.',
    },
    gameRules: {
        en: {
            gameGoal: 'Guess as many secret words as you can in 3 minutes.',
            howToPlay: [
                'You see one box for each letter of the secret word.',
                'Type a word in the boxes. It is checked as soon as you fill the last one.',
                'Green: right letter, right place. Yellow: the letter is in the word, elsewhere. Red: not in the word.',
                'You get as many attempts as the word has letters. Green letters stay in place for your next attempt.',
            ],
            additionalRules: [
                'The game ends when time runs out, even if you still have attempts left.',
                'Letters can repeat in the secret word.',
            ],
            tips: [
                'Start with words that use different vowels to uncover more letters.',
                'Use the yellow letters: try them in a different position.',
            ],
        },
        es: {
            gameGoal: 'Adivina el mayor número de palabras secretas en 3 minutos.',
            howToPlay: [
                'Verás una casilla por cada letra de la palabra secreta.',
                'Escribe una palabra en las casillas. Se comprueba sola al rellenar la última.',
                'Verde: letra en su sitio. Amarillo: la letra está en la palabra, en otro sitio. Rojo: no está.',
                'Tienes tantos intentos como letras tiene la palabra. Las letras en verde se mantienen en el siguiente intento.',
            ],
            additionalRules: [
                'La partida termina cuando se acaba el tiempo, aunque te queden intentos.',
                'No hace falta escribir tildes: una «a» vale por «á».',
                'Las letras pueden repetirse en la palabra secreta.',
            ],
            tips: [
                'Empieza con palabras que tengan vocales distintas para descubrir más letras.',
                'Aprovecha las letras amarillas: pruébalas en otra posición.',
            ],
        },
    },
};

export { WordFinderCopy };
