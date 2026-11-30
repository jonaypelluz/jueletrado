import { Definition } from '@models/types';
import {
    buildQuizOptions,
    clueDefinitionsForLevel,
    collapseSharedSenses,
    formatDefinition,
    getDefinitionForLevel,
    mergeCrosswordClues,
} from '@utils/DefinitionPicker';

const def = (number: number | string): Definition =>
    ({ number, type: 'sustantivo', definition: `definición ${number}` }) as Definition;

const DEFINITIONS: Definition[] = [def(1), def('2'), def(3), def(4), def(5)];

describe('getDefinitionForLevel', () => {
    beforeEach(() => {
        // 0.999 always picks the last eligible definition.
        jest.spyOn(Math, 'random').mockReturnValue(0.999);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test.each([
        ['beginner', 1],
        ['intermediate', 3],
        ['advanced', 5],
        [null, 5],
    ])('for level %p picks only among eligible definitions (last = %p)', (level, expectedNumber) => {
        expect(getDefinitionForLevel(DEFINITIONS, level).number).toBe(expectedNumber);
    });

    test('falls back to all definitions when none matches the level', () => {
        expect(getDefinitionForLevel([def(4), def(5)], 'beginner').number).toBe(5);
    });

    test('treats a string definition number as numeric for beginner', () => {
        expect(getDefinitionForLevel([def('1'), def(2)], 'beginner').number).toBe('1');
    });
});

describe('clueDefinitionsForLevel', () => {
    const sense = (number: number, definition: string): Definition => ({ number, type: 'nombre', definition });

    test('drops the senses that contain the headword, within the level', () => {
        const senses = [sense(1, 'Cría del Gato.'), sense(2, 'Animal felino.'), sense(4, 'Herramienta.')];
        expect(clueDefinitionsForLevel('gato', senses, 'intermediate')).toEqual([sense(2, 'Animal felino.')]);
    });

    test('is empty when every eligible sense reveals the word', () => {
        expect(clueDefinitionsForLevel('gato', [sense(1, 'Relativo al gato.'), sense(2, 'Animal.')], 'beginner')).toEqual([]);
    });
});

describe('formatDefinition', () => {
    test.each([
        ['animal doméstico. Otra cosa', 'Animal doméstico'],
        ['A wooden staff of an approximate length between 2 and 2.5 m. Other', 'A wooden staff of an approximate length between 2 and 2.5 m'],
        ['tiene, p. ej., hojas. Otra', 'Tiene, p. ej., hojas'],
        ['hacer. Abrir un agujero', 'Hacer. Abrir un agujero'],
        ['hacia 550 a. C., fundada. Otra', 'Hacia 550 a. C., fundada'],
        ['coito.', 'Coito'],
        ['planta leñosa, cf. roble. Otra', 'Planta leñosa, cf. roble'],
        ['decir que sí o no. Otra cosa', 'Decir que sí o no'],
        ['siglas de la OTAN. Alianza. Otra', 'Siglas de la OTAN'],
        ['propio de Nueva York, en EE. UU. Otra', 'Propio de Nueva York, en EE. UU'],
        ['el animal mide aprox. dos metros. Otra', 'El animal mide aprox. dos metros'],
        ['planta de 20-80 cm. de altura. Otra', 'Planta de 20-80 cm. de altura'],
        ['planta de 20 cm. Se usa como adorno', 'Planta de 20 cm'],
        ['A small European plum (Prunus domestica subsp. insititia). Other', 'A small European plum (Prunus domestica subsp. insititia)'],
        ['a', 'A'],
        ['', ''],
    ])('formats %p as %p', (input, expected) => {
        expect(formatDefinition(input)).toBe(expected);
    });
});

describe('collapseSharedSenses', () => {
    const entry = (definition: string) => ({ definitions: [{ number: 1, type: 'verbo', definition }] });

    test.each([
        ['es', { abrió: entry('Descubrir lo cerrado.'), abrir: entry('descubrir lo cerrado'), abrieron: entry('Descubrir lo cerrado.'), abre: entry('Descubrir lo cerrado.'), árbol: entry('Planta leñosa.') }, ['abrir', 'árbol']],
        ['es', { dada: entry('Cubo con puntos.'), dado: entry('Cubo con puntos.') }, ['dado']],
        ['en', { runs: entry('To move fast.'), run: entry('To move fast.') }, ['run']],
        ['es', { cosa: entry(''), casa: entry('.'), mesa: entry('Mueble con patas.') }, ['cosa', 'casa', 'mesa']],
    ])('in %s keeps one representative per shared first sense', (locale, words, expected) => {
        expect(Object.keys(collapseSharedSenses(words, locale))).toEqual(expected);
    });
});

describe('mergeCrosswordClues', () => {
    const sense = (number: number, definition: string): Definition => ({ number, type: 'nombre', definition });

    test('drops an accented sibling sense that reveals the stripped key', () => {
        const entries = {
            video: { definitions: [sense(1, 'Sistema de grabación de imágenes.')] },
            vídeo: { definitions: [sense(1, 'Aparato de grabación.'), sense(2, 'video (‖ aparato).')] },
        };

        expect(mergeCrosswordClues(entries, 'advanced').definitions.video).toEqual([
            sense(1, 'Sistema de grabación de imágenes.'),
            sense(1, 'Aparato de grabación.'),
        ]);
    });
});

describe('buildQuizOptions', () => {
    const sense = (number: number, definition: string): Definition => ({ number, type: 'nombre', definition });
    const optionTexts = (options: { definition: string }[]) => options.map((o) => o.definition).sort();

    beforeEach(() => {
        // 0 makes a plain random pick land on a candidate's first sense.
        jest.spyOn(Math, 'random').mockReturnValue(0);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('uses another sense of a distractor whose random sense repeats an option', () => {
        const words = {
            kilo: [sense(1, 'Unidad de masa.')],
            gramo: [sense(1, 'unidad de masa'), sense(2, 'Peso pequeño.')],
        };

        expect(optionTexts(buildQuizOptions(words, 'kilo', 'intermediate', 5))).toEqual(['Peso pequeño.', 'Unidad de masa.']);
    });

    test('skips a distractor whose eligible senses all repeat an option', () => {
        const words = {
            kilo: [sense(1, 'Unidad de masa.')],
            kilogramo: [sense(1, 'Unidad de masa.')],
            gato: [sense(1, 'Animal felino.')],
        };

        expect(buildQuizOptions(words, 'kilo', 'intermediate', 5).map((o) => o.word).sort()).toEqual(['gato', 'kilo']);
    });

    test('stops at maxOptions distinct options', () => {
        const words = Object.fromEntries(
            Array.from({ length: 10 }, (_, i) => [`palabra${i}`, [sense(1, `Sentido distinto número ${i}.`)]]),
        );

        const options = buildQuizOptions(words, 'palabra0', 'intermediate', 5);

        expect(options).toHaveLength(5);
        expect(options.filter((o) => o.isCorrect)).toEqual([{ isCorrect: true, word: 'palabra0', definition: 'Sentido distinto número 0.' }]);
    });
});
