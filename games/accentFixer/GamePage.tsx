'use client';

import React from 'react';
import { AccentFixerCopy } from '@config/games/accentFixer';
import AccentFixerUI from '@games/accentFixer/UI';
import useAccentFixer from '@games/accentFixer/useAccentFixer';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/AccentFixer.scss';

interface AccentFixerPageProps {
    h1: string;
    routeLocale: 'es' | 'en';
    children?: React.ReactNode;
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name and hides
// the route's about block (children, rendered by the server page in the route's language).
const AccentFixerPage: React.FC<AccentFixerPageProps> = ({ h1, routeLocale, children }) => {
    const { locale } = useWordsContext();

    const gameLogic = useAccentFixer();
    const gameConfig = createGamesConfig(locale, AccentFixerCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <AccentFixerUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
            {locale === routeLocale && children}
        </MainLayout>
    );
};

export default AccentFixerPage;
