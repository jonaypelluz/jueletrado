import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import WordsRainPage from '@games/wordsRain/GamePage';

export const metadata = buildPageMetadata('wordsRain', 'es');

export default function Page() {
    return (
        <WordsRainPage h1={getSeo('wordsRain', 'es').h1} routeLocale="es">
            <GameAbout gameId="wordsRain" locale="es" />
            <JsonLd pageId="wordsRain" locale="es" />
        </WordsRainPage>
    );
}
