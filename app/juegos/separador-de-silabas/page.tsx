import { buildPageMetadata, getSeo } from '@config/Seo';
import SyllableSplitterPage from '@games/syllableSplitter/GamePage';

export const metadata = buildPageMetadata('syllableSplitter', 'es');

export default function Page() {
    return <SyllableSplitterPage h1={getSeo('syllableSplitter', 'es').h1} routeLocale="es" />;
}
