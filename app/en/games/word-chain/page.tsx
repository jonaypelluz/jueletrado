import { buildPageMetadata, getSeo } from '@config/Seo';
import WordChainPage from '@games/wordChain/GamePage';

export const metadata = buildPageMetadata('wordChain', 'en');

export default function Page() {
    return <WordChainPage h1={getSeo('wordChain', 'en').h1} routeLocale="en" />;
}
