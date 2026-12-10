import { buildPageMetadata, getSeo } from '@config/Seo';
import { SiteAbout } from '@components/GameAbout';
import HomeContent from '@components/HomeContent';

export const metadata = buildPageMetadata('home', 'en');

export default function EnHomePage() {
    return (
        <HomeContent h1={getSeo('home', 'en').h1} routeLocale="en">
            <SiteAbout locale="en" />
        </HomeContent>
    );
}
