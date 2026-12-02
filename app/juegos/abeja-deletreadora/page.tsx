import { buildPageMetadata, getSeo } from '@config/Seo';
import SpellingBeePage from '@games/spellingBee/GamePage';

export const metadata = buildPageMetadata('spellingBee', 'es');

export default function Page() {
    return <SpellingBeePage h1={getSeo('spellingBee', 'es').h1} routeLocale="es" />;
}
