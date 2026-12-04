import React from 'react';
import type { Metadata } from 'next';
import { getSeo } from '@config/Seo';
import { pagePath } from '@config/routes';

// Old slug of the punctuation page (moved in JUE-0024): sends visitors and crawlers to the new one.
const target = pagePath('spelling', 'en');
const { title, description } = getSeo('spelling', 'en');

export const metadata: Metadata = {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: target },
};

const SpellingMoved: React.FC = () => (
    <>
        <meta httpEquiv="refresh" content={`0;url=${target}`} />
        <p>
            This page has moved to <a href={target}>Punctuation marks</a>.
        </p>
    </>
);

export default SpellingMoved;
