import React from 'react';
import { buildPageMetadata, getSeo } from '@config/Seo';
import { LegalContent } from '@config/translations/Legal';
import Hero from '@components/Hero';
import MainLayout from '@layouts/MainLayout';

export const metadata = buildPageMetadata('cookies', 'en');

const EnCookiesPage: React.FC = () => {
    const { cookiesContent } = LegalContent.en;

    return (
        <MainLayout>
            <Hero title={getSeo('cookies', 'en').h1} />
            <div dangerouslySetInnerHTML={{ __html: cookiesContent }} />
        </MainLayout>
    );
};

export default EnCookiesPage;
