import React from 'react';
import { buildJsonLd, serializeJsonLd } from '@config/JsonLd';

// Server component: the page's structured data (config/JsonLd.ts) as one application/ld+json script.
const JsonLd: React.FC<{ pageId: string; locale: string }> = ({ pageId, locale }) => (
    <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildJsonLd(pageId, locale)) }}
    />
);

export default JsonLd;
