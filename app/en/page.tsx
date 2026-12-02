import { buildPageMetadata, getSeo } from '@config/Seo';
import HomeContent from '@components/HomeContent';

export const metadata = buildPageMetadata('home', 'en');

export default function EnHomePage() {
    return <HomeContent h1={getSeo('home', 'en').h1} routeLocale="en" />;
}
