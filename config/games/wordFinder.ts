import { GameCopy } from '@models/interfaces';

const WordFinderCopy: GameCopy = {
    id: 'wordFinder',
    description: {
        en: 'Guess secret words letter by letter with green, yellow and red clues: up to 10 words against the clock.',
        es: 'Adivina palabras secretas letra a letra con pistas verdes, amarillas y rojas: hasta 10 palabras contra el reloj.',
    },
    gameRules: {
        en: {
            gameGoal: 'Guess as many secret words as you can before the time runs out.',
            howToPlay: [
                'You see one box for each letter of the secret word.',
                'Type a word in the boxes. It is checked as soon as you fill the last one.',
                'Green: right letter, right place. Yellow: the letter is in the word, elsewhere. Red: not in the word.',
                'You get as many attempts as the word has letters. Green letters stay in place for your next attempt.',
                'You have 4 min 30 s in beginner, 3 min in intermediate and 2 min 15 s in advanced.',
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
            gameGoal: 'Adivina el mayor número de palabras secretas antes de que acabe el tiempo.',
            howToPlay: [
                'Verás una casilla por cada letra de la palabra secreta.',
                'Escribe una palabra en las casillas. Se comprueba sola al rellenar la última.',
                'Verde: letra en su sitio. Amarillo: la letra está en la palabra, en otro sitio. Rojo: no está.',
                'Tienes tantos intentos como letras tiene la palabra. Las letras en verde se mantienen en el siguiente intento.',
                'Tienes 4 min 30 s en principiante, 3 min en intermedio y 2 min 15 s en avanzado.',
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
