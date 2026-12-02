import { buildPageMetadata, getSeo } from '@config/Seo';
import WordChainPage from '@games/wordChain/GamePage';

export const metadata = buildPageMetadata('wordChain', 'es');

export default function Page() {
    return <WordChainPage h1={getSeo('wordChain', 'es').h1} routeLocale="es" />;
}
