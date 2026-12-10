'use client';

import React from 'react';
import { LetterMatcherCopy } from '@config/games/letterMatcher';
import LetterMatcherUI from '@games/letterMatcher/UI';
import useLetterMatcher from '@games/letterMatcher/useLetterMatcher';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/LetterMatcher.scss';

interface LetterMatcherPageProps {
    h1: string;
    routeLocale: 'es' | 'en';
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name.
const LetterMatcherPage: React.FC<LetterMatcherPageProps> = ({ h1, routeLocale }) => {
    const { locale } = useWordsContext();

    const gameLogic = useLetterMatcher();
    const gameConfig = createGamesConfig(locale, LetterMatcherCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <LetterMatcherUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
        </MainLayout>
    );
};

export default LetterMatcherPage;
