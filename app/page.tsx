import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import { SiteAbout } from '@components/GameAbout';
import HomeContent from '@components/HomeContent';

export const metadata = buildPageMetadata('home', 'es');

export default function HomePage() {
    return (
        <HomeContent h1={getSeo('home', 'es').h1} routeLocale="es">
            <SiteAbout locale="es" />
            <JsonLd pageId="home" locale="es" />
        </HomeContent>
    );
}
