import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import DefinitionMasterPage from '@games/definitionMaster/GamePage';

export const metadata = buildPageMetadata('definitionMaster', 'es');

export default function Page() {
    return (
        <DefinitionMasterPage h1={getSeo('definitionMaster', 'es').h1} routeLocale="es">
            <GameAbout gameId="definitionMaster" locale="es" />
            <JsonLd pageId="definitionMaster" locale="es" />
        </DefinitionMasterPage>
    );
}
