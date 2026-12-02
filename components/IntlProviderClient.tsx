'use client';

import React, { useEffect } from 'react';
import { IntlProvider } from 'react-intl';
import { GeneralTranslations } from '@config/translations/General';
import { Translation } from '@models/types';
import { useWordsContext } from '@store/WordsContext';

// Title and description come from each page's server metadata (config/Seo.ts); only <html lang> follows the
// locale here (the served /en/* HTML already says "en" after the post-build rewrite, scripts/seo/setHtmlLang.mjs).
const DocumentHeadSync: React.FC = () => {
    const { locale } = useWordsContext();

    useEffect(() => {
        if (typeof document === 'undefined') return;
        document.documentElement.lang = locale;
    }, [locale]);

    return null;
};

const IntlProviderClient: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { locale } = useWordsContext();
    const messages: Translation =
        locale in GeneralTranslations ? GeneralTranslations[locale] : GeneralTranslations['es'];

    return (
        <IntlProvider locale={locale} messages={messages} defaultLocale="es">
            <DocumentHeadSync />
            {children}
        </IntlProvider>
    );
};

export default IntlProviderClient;
