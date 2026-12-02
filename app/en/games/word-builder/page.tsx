import { buildPageMetadata, getSeo } from '@config/Seo';
import WordBuilderPage from '@games/wordBuilder/GamePage';

export const metadata = buildPageMetadata('wordBuilder', 'en');

export default function Page() {
    return <WordBuilderPage h1={getSeo('wordBuilder', 'en').h1} routeLocale="en" />;
}
