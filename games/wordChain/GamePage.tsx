'use client';

import React from 'react';
import { WordChainCopy } from '@config/games/wordChain';
import WordChainUI from '@games/wordChain/UI';
import useWordChain from '@games/wordChain/useWordChain';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/WordChain.scss';

interface WordChainPageProps {
    h1: string;
    routeLocale: 'es' | 'en';
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name.
const WordChainPage: React.FC<WordChainPageProps> = ({ h1, routeLocale }) => {
    const { locale } = useWordsContext();

    const gameLogic = useWordChain();
    const gameConfig = createGamesConfig(locale, WordChainCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <WordChainUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
        </MainLayout>
    );
};

export default WordChainPage;
