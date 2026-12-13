import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import GameAbout from '@components/GameAbout';
import WordChainPage from '@games/wordChain/GamePage';

export const metadata = buildPageMetadata('wordChain', 'en');

export default function Page() {
    return (
        <WordChainPage h1={getSeo('wordChain', 'en').h1} routeLocale="en">
            <GameAbout gameId="wordChain" locale="en" />
            <JsonLd pageId="wordChain" locale="en" />
        </WordChainPage>
    );
}
