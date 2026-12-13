import React from 'react';
import { buildPageMetadata, getSeo } from '@config/Seo';
import JsonLd from '@components/JsonLd';
import PracticeLinks from '@components/PracticeLinks';
import { GeneralTranslations } from '@config/translations/General';
import Content from '@components/Content';
import Hero from '@components/Hero';
import MainLayout from '@layouts/MainLayout';
import '@styles/SpellingRules.scss';

export const metadata = buildPageMetadata('spellingRules', 'es');

const SpellingRules: React.FC = () => {
    const { headerRulesDescription } = GeneralTranslations.es;

    return (
        <MainLayout>
            <JsonLd pageId="spellingRules" locale="es" />
            <Hero title={getSeo('spellingRules', 'es').h1} subtitle={headerRulesDescription} />
            <Content />
            <PracticeLinks ruleId="spellingRules" locale="es" />
        </MainLayout>
    );
};

export default SpellingRules;
