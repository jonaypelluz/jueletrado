import { GameCopy } from '@models/interfaces';

const WordsRainCopy: GameCopy = {
    id: 'wordsRain',
    description: {
        en: 'Tap the correctly spelled words before they hit the ground and let the misspelled ones fall. Spelling at speed.',
        es: 'Pulsa las palabras bien escritas antes de que lleguen al suelo y deja caer las mal escritas. Ortografía con rapidez.',
    },
    gameRules: {
        en: {
            gameGoal: 'Last as long as you can without losing your 15 lives.',
            howToPlay: [
                'Correctly and incorrectly spelled words fall from the top of the screen.',
                'Tap the correctly spelled words to clear them. They do not score points.',
                'Tapping a misspelled word costs you a life.',
                'A correctly spelled word that reaches the ground also costs a life. Misspelled words can fall safely.',
            ],
            additionalRules: [
                'You start at speed level 1 in beginner, 6 in intermediate and 11 in advanced.',
                'Every 10 seconds the level goes up and words fall faster. Every 5 levels they also appear more often.',
                'The game ends when you lose all 15 lives. You then see the words you tapped wrongly or let fall.',
            ],
            tips: [
                'A word and its misspelled versions usually fall close together: compare them.',
                'Do not tap just to tap: letting a misspelled word fall costs nothing.',
            ],
        },
        es: {
            gameGoal: 'Aguanta el mayor tiempo posible sin perder tus 15 vidas.',
            howToPlay: [
                'Desde arriba caen palabras bien y mal escritas.',
                'Pulsa las palabras bien escritas para quitarlas. No suman puntos.',
                'Pulsar una palabra mal escrita te quita una vida.',
                'Si una palabra bien escrita llega al suelo, también pierdes una vida. Las mal escritas pueden caer sin problema.',
            ],
            additionalRules: [
                'Empiezas en el nivel de velocidad 1 en principiante, 6 en intermedio y 11 en avanzado.',
                'Cada 10 segundos subes de nivel y las palabras caen más rápido. Cada 5 niveles, además, aparecen más a menudo.',
                'La partida termina al perder las 15 vidas. Después verás qué palabras pulsaste mal o dejaste caer.',
            ],
            tips: [
                'Una palabra y sus versiones mal escritas suelen caer juntas: compáralas.',
                'No pulses por pulsar: dejar caer una palabra mal escrita no cuesta nada.',
            ],
        },
    },
};

export { WordsRainCopy };
