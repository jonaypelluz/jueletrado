'use client';

import React from 'react';
import { WordBuilderCopy } from '@config/games/wordBuilder';
import WordBuilderUI from '@games/wordBuilder/UI';
import useWordBuilder from '@games/wordBuilder/useWordBuilder';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/WordBuilder.scss';

interface WordBuilderPageProps {
    h1: string;
    routeLocale: 'es' | 'en';
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name.
const WordBuilderPage: React.FC<WordBuilderPageProps> = ({ h1, routeLocale }) => {
    const { locale } = useWordsContext();

    const gameLogic = useWordBuilder();
    const gameConfig = createGamesConfig(locale, WordBuilderCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <WordBuilderUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
        </MainLayout>
    );
};

export default WordBuilderPage;
