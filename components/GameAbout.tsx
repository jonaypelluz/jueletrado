import React from 'react';
import Link from 'next/link';
import { AboutLocale, HomeAbout, getGameAbout } from '@config/GameAbout';
import { GamesRoutes } from '@config/gamesRoutes';
import { GamesCards } from '@config/translations/Games';
import '@styles/GameAbout.scss';

const labels = {
    es: { about: 'Sobre este juego', related: 'Juegos relacionados', site: 'Sobre Jueletrado' },
    en: { about: 'About this game', related: 'Related games', site: 'About Jueletrado' },
};

const gameTitle = (gameId: string, locale: AboutLocale): string =>
    GamesCards.find((game) => game.id === gameId)?.title[locale] ?? gameId;

// Server component: the game page's indexable text and its related games, rendered below the game area.
const GameAbout: React.FC<{ gameId: string; locale: AboutLocale }> = ({ gameId, locale }) => {
    const { text, related } = getGameAbout(gameId, locale);
    return (
        <section className="game-about">
            <h2>{labels[locale].about}</h2>
            <p>{text}</p>
            <h2>{labels[locale].related}</h2>
            <ul className="game-about-links">
                {related.map((id) => (
                    <li key={id}>
                        <Link href={`${GamesRoutes[locale][id]}/`}>{gameTitle(id, locale)}</Link>
                    </li>
                ))}
            </ul>
        </section>
    );
};

// Server component: the home's indexable paragraph.
const SiteAbout: React.FC<{ locale: AboutLocale }> = ({ locale }) => (
    <section className="game-about">
        <h2>{labels[locale].site}</h2>
        <p>{HomeAbout[locale]}</p>
    </section>
);

export { gameTitle, SiteAbout };
export default GameAbout;
