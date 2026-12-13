import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import SpellTowerPage from '@games/spellTower/GamePage';

export const metadata = buildPageMetadata('spellTower', 'es');

export default function Page() {
    return (
        <SpellTowerPage h1={getSeo('spellTower', 'es').h1} routeLocale="es">
            <GameAbout gameId="spellTower" locale="es" />
            <JsonLd pageId="spellTower" locale="es" />
        </SpellTowerPage>
    );
}
