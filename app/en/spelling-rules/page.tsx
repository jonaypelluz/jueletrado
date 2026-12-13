import React from 'react';
import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import PracticeLinks from '@components/PracticeLinks';
import { GeneralTranslations } from '@config/translations/General';
import Content from '@components/Content';
import Hero from '@components/Hero';
import MainLayout from '@layouts/MainLayout';
import '@styles/SpellingRules.scss';

export const metadata = buildPageMetadata('spellingRules', 'en');

const SpellingRulesPage: React.FC = () => {
    const { headerRulesDescription } = GeneralTranslations.en;

    return (
        <MainLayout>
            <JsonLd pageId="spellingRules" locale="en" />
            <Hero title={getSeo('spellingRules', 'en').h1} subtitle={headerRulesDescription} />
            <Content />
            <PracticeLinks ruleId="spellingRules" locale="en" />
        </MainLayout>
    );
};

export default SpellingRulesPage;
