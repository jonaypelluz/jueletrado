import { buildPageMetadata, getSeo } from '@config/Seo';
import GameAbout from '@components/GameAbout';
import WordBuilderPage from '@games/wordBuilder/GamePage';

export const metadata = buildPageMetadata('wordBuilder', 'es');

export default function Page() {
    return (
        <WordBuilderPage h1={getSeo('wordBuilder', 'es').h1} routeLocale="es">
            <GameAbout gameId="wordBuilder" locale="es" />
        </WordBuilderPage>
    );
}
