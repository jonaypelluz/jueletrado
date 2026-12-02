import type { MetadataRoute } from 'next';

// Prototype (JUE-0022): replaces public/robots.txt (remove it, or the build fails on the clash).
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: '*', allow: '/' },
        sitemap: 'https://jueletrado.com/sitemap.xml',
    };
}
