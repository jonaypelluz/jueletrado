import React from 'react';
import Link from 'next/link';
import { AboutLocale, getRulePractice } from '@config/GameAbout';
import { GamesRoutes } from '@config/translations/Games';
import { gameTitle } from '@components/GameAbout';
import '@styles/GameAbout.scss';

const labels = {
    es: { title: 'Practica con…', general: 'Practica tu ortografía con…', inSpanish: '' },
    en: { title: 'Practise with…', general: 'Practise your spelling with…', inSpanish: ' (in Spanish)' },
};

// Server component: links from a spelling rule page to the games that practise it.
const PracticeLinks: React.FC<{ ruleId: string; locale: AboutLocale }> = ({ ruleId, locale }) => {
    const { locale: gamesLocale, games, general } = getRulePractice(ruleId, locale);
    const suffix = gamesLocale !== locale ? labels[locale].inSpanish : '';
    return (
        <section className="game-about">
            <h2>{general ? labels[locale].general : labels[locale].title}</h2>
            <ul className="game-about-links">
                {games.map((id) => (
                    <li key={id}>
                        <Link href={`${GamesRoutes[gamesLocale][id]}/`} hrefLang={gamesLocale !== locale ? gamesLocale : undefined}>
                            {gameTitle(id, gamesLocale)}
                        </Link>
                        {suffix}
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default PracticeLinks;
