import { buildPageMetadata, getSeo } from '@config/Seo';
import GameAbout from '@components/GameAbout';
import WordsRainPage from '@games/wordsRain/GamePage';

export const metadata = buildPageMetadata('wordsRain', 'en');

export default function Page() {
    return (
        <WordsRainPage h1={getSeo('wordsRain', 'en').h1} routeLocale="en">
            <GameAbout gameId="wordsRain" locale="en" />
        </WordsRainPage>
    );
}
