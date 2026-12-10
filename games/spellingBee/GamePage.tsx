'use client';

import React from 'react';
import { SpellingBeeCopy } from '@config/games/spellingBee';
import SpellingBeeUI from '@games/spellingBee/UI';
import useSpellingBee from '@games/spellingBee/useSpellingBee';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/SpellingBee.scss';

interface SpellingBeePageProps {
    h1: string;
    routeLocale: 'es' | 'en';
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name.
const SpellingBeePage: React.FC<SpellingBeePageProps> = ({ h1, routeLocale }) => {
    const { locale } = useWordsContext();

    const gameLogic = useSpellingBee();
    const gameConfig = createGamesConfig(locale, SpellingBeeCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <SpellingBeeUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
        </MainLayout>
    );
};

export default SpellingBeePage;
