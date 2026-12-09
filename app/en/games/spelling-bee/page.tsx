import { buildPageMetadata, getSeo } from '@config/Seo';
import GameAbout from '@components/GameAbout';
import SpellingBeePage from '@games/spellingBee/GamePage';

export const metadata = buildPageMetadata('spellingBee', 'en');

export default function Page() {
    return (
        <SpellingBeePage h1={getSeo('spellingBee', 'en').h1} routeLocale="en">
            <GameAbout gameId="spellingBee" locale="en" />
        </SpellingBeePage>
    );
}
