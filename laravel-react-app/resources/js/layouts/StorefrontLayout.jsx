import { Link, usePage } from '@inertiajs/react';
import Icon from '../components/Icon';
import { formatCount } from '../lib/format';
import { routes } from '../lib/routes';

/**
 * The storefront's frame: a sticky header with the shop link, the cart
 * count and the account action, then the page content.
 *
 * The cart count is a status, not a link, until the Cart page exists.
 */
export default function StorefrontLayout({ children }) {
    const { auth, cart } = usePage().props;
    const actionClass = 'flex min-h-11 items-center rounded-full px-3 font-medium text-accent-ink hover:bg-surface';

    return (
        <div className="min-h-dvh">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-full focus:bg-page focus:px-4 focus:py-2"
            >
                Skip to content
            </a>

            <header className="sticky top-0 z-10 border-b border-line bg-page/85 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 pt-[env(safe-area-inset-top)]">
                    <Link href={routes.shop()} className="flex min-h-11 items-center text-lg font-semibold">
                        Ordering System
                    </Link>

                    <nav aria-label="Account" className="flex items-center gap-1">
                        <p
                            className="flex min-h-11 items-center gap-1.5 px-2 text-ink-muted"
                            aria-label={`${formatCount(cart.count, 'item')} in cart`}
                        >
                            <Icon name="shopping-cart" />
                            <span className="font-medium tabular-nums" aria-hidden="true">
                                {cart.count}
                            </span>
                        </p>

                        {auth.user ? (
                            <Link href={routes.logout()} method="post" as="button" className={actionClass}>
                                Log Out
                            </Link>
                        ) : (
                            <Link href={routes.login()} className={actionClass}>
                                Log In
                            </Link>
                        )}
                    </nav>
                </div>
            </header>

            <main id="main" className="mx-auto max-w-6xl px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">
                {children}
            </main>
        </div>
    );
}
