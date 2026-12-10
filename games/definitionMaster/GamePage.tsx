'use client';

import React from 'react';
import { DefinitionMasterCopy } from '@config/games/definitionMaster';
import DefinitionMasterUI from '@games/definitionMaster/UI';
import useDefinitionMaster from '@games/definitionMaster/useDefinitionMaster';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/DefinitionMaster.scss';

interface DefinitionMasterPageProps {
    h1: string;
    routeLocale: 'es' | 'en';
    children?: React.ReactNode;
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name and hides
// the route's about block (children, rendered by the server page in the route's language).
const DefinitionMasterPage: React.FC<DefinitionMasterPageProps> = ({ h1, routeLocale, children }) => {
    const { locale } = useWordsContext();

    const gameLogic = useDefinitionMaster();
    const gameConfig = createGamesConfig(locale, DefinitionMasterCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <DefinitionMasterUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
            {locale === routeLocale && children}
        </MainLayout>
    );
};

export default DefinitionMasterPage;
