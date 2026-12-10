'use client';

import React from 'react';
import { WordsRainCopy } from '@config/games/wordsRain';
import WordsRainUI from '@games/wordsRain/UI';
import useWordsRain from '@games/wordsRain/useWordsRain';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/WordsRain.scss';

interface WordsRainPageProps {
    h1: string;
    routeLocale: 'es' | 'en';
    children?: React.ReactNode;
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name and hides
// the route's about block (children, rendered by the server page in the route's language).
const WordsRainPage: React.FC<WordsRainPageProps> = ({ h1, routeLocale, children }) => {
    const { locale } = useWordsContext();

    const gameLogic = useWordsRain();
    const gameConfig = createGamesConfig(locale, WordsRainCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <WordsRainUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
            {locale === routeLocale && children}
        </MainLayout>
    );
};

export default WordsRainPage;
