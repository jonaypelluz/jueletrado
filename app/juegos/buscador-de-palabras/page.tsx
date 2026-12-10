import { buildPageMetadata, getSeo } from '@config/Seo';
import GameAbout from '@components/GameAbout';
import WordFinderPage from '@games/wordFinder/GamePage';

export const metadata = buildPageMetadata('wordFinder', 'es');

export default function Page() {
    return (
        <WordFinderPage h1={getSeo('wordFinder', 'es').h1} routeLocale="es">
            <GameAbout gameId="wordFinder" locale="es" />
        </WordFinderPage>
    );
}
