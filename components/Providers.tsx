'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import IntlProviderClient from '@components/IntlProviderClient';
import { localeFromPath } from '@config/routes';
import { CookieConsentProvider } from '@context/CookieContext';
import { WordsContextProvider } from '@store/WordsContext';

const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const pathname = usePathname();
    // Locale from the URL on first render so SSR and the first client paint match.
    const initialLocale = localeFromPath(pathname);

    return (
        <CookieConsentProvider>
            <WordsContextProvider initialLocale={initialLocale}>
                <IntlProviderClient>{children}</IntlProviderClient>
            </WordsContextProvider>
        </CookieConsentProvider>
    );
};

export default Providers;
