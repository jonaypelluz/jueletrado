import React from 'react';
import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import Games from '@components/Games';
import Hero from '@components/Hero';
import MainLayout from '@layouts/MainLayout';

export const metadata = buildPageMetadata('games', 'en');

const EnAllGamesPage: React.FC = () => {
    return (
        <MainLayout>
            <JsonLd pageId="games" locale="en" />
            <Hero title={getSeo('games', 'en').h1} />
            <Games />
        </MainLayout>
    );
};

export default EnAllGamesPage;
