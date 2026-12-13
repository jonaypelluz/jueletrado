import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import LetterMatcherPage from '@games/letterMatcher/GamePage';

export const metadata = buildPageMetadata('letterMatcher', 'es');

export default function Page() {
    return (
        <LetterMatcherPage h1={getSeo('letterMatcher', 'es').h1} routeLocale="es">
            <GameAbout gameId="letterMatcher" locale="es" />
            <JsonLd pageId="letterMatcher" locale="es" />
        </LetterMatcherPage>
    );
}
