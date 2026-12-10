'use client';

import React from 'react';
import { SyllableSplitterCopy } from '@config/games/syllableSplitter';
import SyllableSplitterUI from '@games/syllableSplitter/UI';
import useSyllableSplitter from '@games/syllableSplitter/useSyllableSplitter';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/SyllableSplitter.scss';

interface SyllableSplitterPageProps {
    h1: string;
    routeLocale: 'es' | 'en';
    children?: React.ReactNode;
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name and hides
// the route's about block (children, rendered by the server page in the route's language).
const SyllableSplitterPage: React.FC<SyllableSplitterPageProps> = ({ h1, routeLocale, children }) => {
    const { locale } = useWordsContext();

    const gameLogic = useSyllableSplitter();
    const gameConfig = createGamesConfig(locale, SyllableSplitterCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <SyllableSplitterUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
            {locale === routeLocale && children}
        </MainLayout>
    );
};

export default SyllableSplitterPage;
