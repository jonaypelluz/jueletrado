'use client';

import React from 'react';
import { CrossWordPuzzleCopy } from '@config/games/crossWordPuzzle';
import CrossWordPuzzleUI from '@games/crossWordPuzzle/UI';
import useCrossWordPuzzle from '@games/crossWordPuzzle/useCrossWordPuzzle';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/CrossWordPuzzle.scss';

interface CrossWordPuzzlePageProps {
    h1: string;
    routeLocale: 'es' | 'en';
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name.
const CrossWordPuzzlePage: React.FC<CrossWordPuzzlePageProps> = ({ h1, routeLocale }) => {
    const { locale } = useWordsContext();

    const gameLogic = useCrossWordPuzzle();
    const gameConfig = createGamesConfig(locale, CrossWordPuzzleCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <CrossWordPuzzleUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
        </MainLayout>
    );
};

export default CrossWordPuzzlePage;
