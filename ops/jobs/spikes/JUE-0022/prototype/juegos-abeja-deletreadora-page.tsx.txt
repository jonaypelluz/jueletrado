import type { Metadata } from 'next';
import SpellingBeePage from './SpellingBeeClient';

// Prototype (JUE-0022): server page that owns the metadata and renders the unchanged client game.
const title = 'Abeja deletreadora: juego de deletreo y dictado';
const description =
    'Lee la definición y escribe la palabra completa, con sus tildes. Un juego de deletreo para practicar la ortografía de memoria.';

export const metadata: Metadata = {
    title,
    description,
    alternates: {
        canonical: '/juegos/abeja-deletreadora/',
        languages: {
            es: '/juegos/abeja-deletreadora/',
            en: '/en/games/spelling-bee/',
            'x-default': '/juegos/abeja-deletreadora/',
        },
    },
    openGraph: {
        type: 'website',
        locale: 'es_ES',
        siteName: 'Jueletrado',
        url: '/juegos/abeja-deletreadora/',
        title,
        description,
        images: [{ url: '/images/games/spellingBee.png', width: 1535, height: 1534 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/images/games/spellingBee.png'] },
};

export default function Page() {
    return <SpellingBeePage />;
}
