import { GameCopy } from '@models/interfaces';

const CrossWordPuzzleCopy: GameCopy = {
    id: 'crossWordPuzzle',
    description: {
        en: 'Fill the grid with the words that match each definition. Wrong letters turn red, so you can fix them as you go.',
        es: 'Rellena la cuadrícula con las palabras de cada definición. Las letras incorrectas se marcan en rojo al momento.',
    },
    gameRules: {
        en: {
            gameGoal: 'Complete the crossword by filling every square correctly.',
            howToPlay: [
                'Press Start to generate a new crossword.',
                'Each definition in the list has a colour. Its word uses the same colour in the grid.',
                'Type one letter per square. A wrong letter turns red.',
                'When a word is complete, its definition is crossed out.',
                'The crossword is done when every square is correct.',
            ],
            additionalRules: [
                'The first letter of one word is already filled in.',
                'Grey squares are shared by two words.',
                'Higher levels have more words.',
            ],
            tips: [
                'Start with the definitions you find easiest and use the crossing letters for the hard ones.',
            ],
        },
        es: {
            gameGoal: 'Completa el crucigrama rellenando bien todas las casillas.',
            howToPlay: [
                'Pulsa Jugar para generar un crucigrama nuevo.',
                'Cada definición de la lista tiene un color. Su palabra usa ese mismo color en la cuadrícula.',
                'Escribe una letra en cada casilla. Si es incorrecta, se marca en rojo.',
                'Al completar una palabra, su definición se tacha.',
                'El crucigrama está resuelto cuando todas las casillas son correctas.',
            ],
            additionalRules: [
                'Las palabras se escriben sin tildes.',
                'La primera letra de una palabra ya viene puesta. Las casillas grises son compartidas por dos palabras.',
                'Cuanto más alto es el nivel, más palabras tiene el crucigrama.',
            ],
            tips: [
                'Empieza por las definiciones más fáciles y usa las letras que se cruzan para las difíciles.',
            ],
        },
    },
};

export { CrossWordPuzzleCopy };
