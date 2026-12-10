'use client';

import React from 'react';
import { SpellTowerCopy } from '@config/games/spellTower';
import SpellTowerUI from '@games/spellTower/UI';
import useSpellTower from '@games/spellTower/useSpellTower';
import { createGamesConfig } from '@hooks/useGamesConfig';
import MainLayout from '@layouts/MainLayout';
import { useWordsContext } from '@store/WordsContext';
import '@styles/SpellTower.scss';

interface SpellTowerPageProps {
    h1: string;
    routeLocale: 'es' | 'en';
    children?: React.ReactNode;
}

// The hero shows the route's SEO H1 (config/Seo.ts, passed by the server page); once the context locale differs
// from the route's (a returning user switched by WordsContext), it falls back to the localised game name and hides
// the route's about block (children, rendered by the server page in the route's language).
const SpellTowerPage: React.FC<SpellTowerPageProps> = ({ h1, routeLocale, children }) => {
    const { locale } = useWordsContext();

    const gameLogic = useSpellTower();
    const gameConfig = createGamesConfig(locale, SpellTowerCopy);

    return (
        <MainLayout>
            {gameConfig && (
                <SpellTowerUI
                    gameConfig={locale === routeLocale ? { ...gameConfig, title: h1 } : gameConfig}
                    {...gameLogic}
                />
            )}
            {locale === routeLocale && children}
        </MainLayout>
    );
};

export default SpellTowerPage;
