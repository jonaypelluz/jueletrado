import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import CrossWordPuzzlePage from '@games/crossWordPuzzle/GamePage';

export const metadata = buildPageMetadata('crossWordPuzzle', 'es');

export default function Page() {
    return (
        <CrossWordPuzzlePage h1={getSeo('crossWordPuzzle', 'es').h1} routeLocale="es">
            <GameAbout gameId="crossWordPuzzle" locale="es" />
            <JsonLd pageId="crossWordPuzzle" locale="es" />
        </CrossWordPuzzlePage>
    );
}
