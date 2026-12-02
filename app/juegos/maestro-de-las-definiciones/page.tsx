import { buildPageMetadata, getSeo } from '@config/Seo';
import DefinitionMasterPage from '@games/definitionMaster/GamePage';

export const metadata = buildPageMetadata('definitionMaster', 'es');

export default function Page() {
    return <DefinitionMasterPage h1={getSeo('definitionMaster', 'es').h1} routeLocale="es" />;
}
