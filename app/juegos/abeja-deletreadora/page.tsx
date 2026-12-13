import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import SpellingBeePage from '@games/spellingBee/GamePage';

export const metadata = buildPageMetadata('spellingBee', 'es');

export default function Page() {
    return (
        <SpellingBeePage h1={getSeo('spellingBee', 'es').h1} routeLocale="es">
            <GameAbout gameId="spellingBee" locale="es" />
            <JsonLd pageId="spellingBee" locale="es" />
        </SpellingBeePage>
    );
}
