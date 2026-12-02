import React from 'react';
import { buildPageMetadata, getSeo } from '@config/Seo';
import { LegalContent } from '@config/translations/Legal';
import Hero from '@components/Hero';
import MainLayout from '@layouts/MainLayout';

export const metadata = buildPageMetadata('privacy', 'es');

const Privacy: React.FC = () => {
    const { privacyContent } = LegalContent.es;

    return (
        <MainLayout>
            <Hero title={getSeo('privacy', 'es').h1} />
            <div dangerouslySetInnerHTML={{ __html: privacyContent }} />
        </MainLayout>
    );
};

export default Privacy;
