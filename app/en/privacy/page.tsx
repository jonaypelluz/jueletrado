import React from 'react';
import { buildPageMetadata, getSeo } from '@config/Seo';
import { LegalContent } from '@config/translations/Legal';
import Hero from '@components/Hero';
import MainLayout from '@layouts/MainLayout';

export const metadata = buildPageMetadata('privacy', 'en');

const EnPrivacyPage: React.FC = () => {
    const { privacyContent } = LegalContent.en;

    return (
        <MainLayout>
            <Hero title={getSeo('privacy', 'en').h1} />
            <div dangerouslySetInnerHTML={{ __html: privacyContent }} />
        </MainLayout>
    );
};

export default EnPrivacyPage;
