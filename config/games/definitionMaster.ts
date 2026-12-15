import { GameCopy } from '@models/interfaces';

const DefinitionMasterCopy: GameCopy = {
    id: 'definitionMaster',
    description: {
        en: 'Choose a letter and match 10 words to their definitions, picking from five options each time. Learn new words.',
        es: 'Elige una letra y acierta la definición de 10 palabras entre cinco opciones cada vez. Aprende palabras nuevas.',
    },
    gameRules: {
        en: {
            gameGoal: 'Match as many words as you can to their correct definition.',
            howToPlay: [
                'Press Start and choose a letter.',
                'You see a word and five definitions: tap the correct one.',
                'A right answer turns blue and scores a point.',
                'A wrong answer turns red and shows which word it belongs to. The correct one turns blue.',
                'Press Next word. After 10 words you see your score.',
            ],
            additionalRules: [
                'Wrong answers do not subtract points.',
                'To keep playing, press Choose another letter. Letters with too few words at your level are not available.',
            ],
            tips: [
                'The wrong options are definitions of the other words in the round, so they can help you later.',
            ],
        },
        es: {
            gameGoal: 'Acierta la definición del mayor número de palabras posible.',
            howToPlay: [
                'Pulsa Jugar y elige una letra.',
                'Verás una palabra y cinco definiciones: pulsa la correcta.',
                'Si aciertas, se marca en azul y sumas un punto.',
                'Si fallas, tu opción se marca en rojo con la palabra a la que pertenece, y la correcta en azul.',
                'Pulsa Siguiente palabra. Tras 10 palabras verás tu puntuación.',
            ],
            additionalRules: [
                'Fallar no resta puntos.',
                'Para seguir jugando, pulsa Elegir otra letra. Las letras con pocas palabras en tu nivel no están disponibles.',
            ],
            tips: [
                'Las opciones incorrectas son definiciones de las otras palabras de la partida: te servirán más adelante.',
            ],
        },
    },
};

export { DefinitionMasterCopy };
