'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useIntl } from 'react-intl';
import LocalesConfig from '@config/LocaleConfig';
import { otherLanguageHref } from '@config/routes';
import { LocaleConfig } from '@models/types';
import { useWordsContext } from '@store/WordsContext';
import CookieConsent from './CookieConsent';
import InstallAppButton from './InstallAppButton';

const Foot: React.FC = () => {
    const intl = useIntl();
    const { locale, setLocale, currentRoutes } = useWordsContext();
    const router = useRouter();
    const other = otherLanguageHref(usePathname() ?? '/');
    const otherName = LocalesConfig.find((loc: LocaleConfig) => loc.lang === other.locale)?.name;
    if (!otherName) throw new Error(`No LocalesConfig entry for ${other.locale}`);

    const [showModal, setShowModal] = useState(true);

    const handleLocaleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        setLocale(value);
        const url: { [key: string]: string } = {
            es: '/',
            en: '/en/',
        };
        router.push(url[value]);
    };

    return (
        <footer className="footer">
            <a
                target="_blank"
                href="https://www.buymeacoffee.com/jonaypelluz"
                rel="noopener noreferrer"
                className="buy-m-a-coffee"
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="https://cdn.buymeacoffee.com/buttons/bmc-new-btn-logo.svg"
                    alt={intl.formatMessage({ id: 'donateAction' })}
                />
                <span>
                    <strong>{intl.formatMessage({ id: 'donateTitle' })}</strong>
                    <em>{intl.formatMessage({ id: 'donateAction' })}</em>
                </span>
            </a>
            <select className="locale-select" value={locale} onChange={handleLocaleChange}>
                {LocalesConfig.map((loc: LocaleConfig, index: number) => (
                    <option key={index} value={loc.lang}>
                        {loc.name}
                    </option>
                ))}
            </select>
            <Link
                className="locale-link"
                href={other.href}
                hrefLang={other.locale}
                onClick={(e) => {
                    // A modified click opens a new tab: keep this tab's locale and storage.
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    setLocale(other.locale);
                }}
            >
                {otherName}
            </Link>
            <InstallAppButton />
            <div className="footer-links">
                <p>
                    <Link className="first-link" href={currentRoutes.privacy}>
                        {intl.formatMessage({ id: 'privacyTitle' })}
                    </Link>
                    <Link className="first-link" href={currentRoutes.cookies}>
                        {intl.formatMessage({ id: 'cookiesTitle' })}
                    </Link>
                    <a
                        href="#"
                        className="cookie-button"
                        onClick={(e) => {
                            e.preventDefault();
                            setShowModal(true);
                        }}
                    >
                        {intl.formatMessage({ id: 'cookiesSettings' })}
                    </a>
                </p>
                <strong className="powered">powered by @jonaypelluz</strong>
            </div>
            <CookieConsent showModal={showModal} setShowModal={setShowModal} />
        </footer>
    );
};

export default Foot;
