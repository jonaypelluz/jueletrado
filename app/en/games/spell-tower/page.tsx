import { buildPageMetadata, getSeo } from '@config/Seo';
import GameAbout from '@components/GameAbout';
import SpellTowerPage from '@games/spellTower/GamePage';

export const metadata = buildPageMetadata('spellTower', 'en');

export default function Page() {
    return (
        <SpellTowerPage h1={getSeo('spellTower', 'en').h1} routeLocale="en">
            <GameAbout gameId="spellTower" locale="en" />
        </SpellTowerPage>
    );
}
