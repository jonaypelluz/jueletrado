import { buildPageMetadata, getSeo } from '@config/Seo';
import GameAbout from '@components/GameAbout';
import WordChainPage from '@games/wordChain/GamePage';

export const metadata = buildPageMetadata('wordChain', 'es');

export default function Page() {
    return (
        <WordChainPage h1={getSeo('wordChain', 'es').h1} routeLocale="es">
            <GameAbout gameId="wordChain" locale="es" />
        </WordChainPage>
    );
}
