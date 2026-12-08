import { Head, Link } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { routes } from '../../lib/routes';

const descriptions = {
    403: 'You do not have permission to view or change this resource.',
    404: 'The page or record you requested could not be found.',
    419: 'Your session expired. Please log in again.',
    422: 'The request could not be completed. Please review the submitted information.',
    500: 'Something went wrong on the server.',
    503: 'The service is temporarily unavailable.',
};

export default function ErrorPage({ status, title }) {
    return (
        <StorefrontLayout>
            <Head title={`${status} ${title}`} />
            <div className="mx-auto mt-12 max-w-lg rounded-xl bg-card p-8 text-center">
                <p className="text-5xl font-black text-accent-ink">{status}</p>
                <h1 className="mt-3 text-2xl font-extrabold">{title}</h1>
                <p className="mt-3 text-ink-muted">{descriptions[status] || 'The request could not be completed.'}</p>
                <Link href={routes.home()} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-bold text-on-accent">
                    Return Home
                </Link>
            </div>
        </StorefrontLayout>
    );
}
