import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import LetterMatcherPage from '@games/letterMatcher/GamePage';

export const metadata = buildPageMetadata('letterMatcher', 'en');

export default function Page() {
    return (
        <LetterMatcherPage h1={getSeo('letterMatcher', 'en').h1} routeLocale="en">
            <GameAbout gameId="letterMatcher" locale="en" />
            <JsonLd pageId="letterMatcher" locale="en" />
        </LetterMatcherPage>
    );
}
