import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import WordFinderPage from '@games/wordFinder/GamePage';

export const metadata = buildPageMetadata('wordFinder', 'en');

export default function Page() {
    return (
        <WordFinderPage h1={getSeo('wordFinder', 'en').h1} routeLocale="en">
            <GameAbout gameId="wordFinder" locale="en" />
            <JsonLd pageId="wordFinder" locale="en" />
        </WordFinderPage>
    );
}
