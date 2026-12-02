import { buildPageMetadata, getSeo } from '@config/Seo';
import DefinitionMasterPage from '@games/definitionMaster/GamePage';

export const metadata = buildPageMetadata('definitionMaster', 'en');

export default function Page() {
    return <DefinitionMasterPage h1={getSeo('definitionMaster', 'en').h1} routeLocale="en" />;
}
