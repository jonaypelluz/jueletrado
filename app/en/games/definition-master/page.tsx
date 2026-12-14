import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import DefinitionMasterPage from '@games/definitionMaster/GamePage';

export const metadata = buildPageMetadata('definitionMaster', 'en');

export default function Page() {
    return (
        <DefinitionMasterPage h1={getSeo('definitionMaster', 'en').h1} routeLocale="en">
            <GameAbout gameId="definitionMaster" locale="en" />
            <JsonLd pageId="definitionMaster" locale="en" />
        </DefinitionMasterPage>
    );
}
