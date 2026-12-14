import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import SyllableSplitterPage from '@games/syllableSplitter/GamePage';

export const metadata = buildPageMetadata('syllableSplitter', 'es');

export default function Page() {
    return (
        <SyllableSplitterPage h1={getSeo('syllableSplitter', 'es').h1} routeLocale="es">
            <GameAbout gameId="syllableSplitter" locale="es" />
            <JsonLd pageId="syllableSplitter" locale="es" />
        </SyllableSplitterPage>
    );
}
