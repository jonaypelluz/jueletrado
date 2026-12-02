import { buildPageMetadata, getSeo } from '@config/Seo';
import CrossWordPuzzlePage from '@games/crossWordPuzzle/GamePage';

export const metadata = buildPageMetadata('crossWordPuzzle', 'en');

export default function Page() {
    return <CrossWordPuzzlePage h1={getSeo('crossWordPuzzle', 'en').h1} routeLocale="en" />;
}
