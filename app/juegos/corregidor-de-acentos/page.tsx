import { buildPageMetadata, getSeo } from '@config/Seo';
import AccentFixerPage from '@games/accentFixer/GamePage';

export const metadata = buildPageMetadata('accentFixer', 'es');

export default function Page() {
    return <AccentFixerPage h1={getSeo('accentFixer', 'es').h1} routeLocale="es" />;
}
