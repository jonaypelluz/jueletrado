import { buildPageMetadata, getSeo } from '@config/Seo';
import LetterMatcherPage from '@games/letterMatcher/GamePage';

export const metadata = buildPageMetadata('letterMatcher', 'en');

export default function Page() {
    return <LetterMatcherPage h1={getSeo('letterMatcher', 'en').h1} routeLocale="en" />;
}
