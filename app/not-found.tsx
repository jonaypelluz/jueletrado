import type { Metadata } from 'next';
import { getSeo } from '@config/Seo';
import NotFoundContent from '@components/NotFoundContent';

const { title, description } = getSeo('notFound', 'es');

// Own title and description, kept out of the index; no canonical or alternates (not a page of the site).
export const metadata: Metadata = {
    title,
    description,
    robots: { index: false, follow: true },
};

export default function NotFound() {
    return <NotFoundContent />;
}
