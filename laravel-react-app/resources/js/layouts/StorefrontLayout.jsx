import { Link, usePage } from '@inertiajs/react';
import Icon from '../components/Icon';
import { formatCount } from '../lib/format';
import { routes } from '../lib/routes';

/**
 * The storefront's frame: a sticky orange band with the shop link, cart
 * count and account action, then the page content on the grey canvas.
 *
 * `band` is extra content placed inside the orange band under the top row,
 * such as the Shop page's search field, so it stays on screen while scrolling.
 * The cart count is a status, not a link, until the Cart page exists.
 */
export default function StorefrontLayout({ band = null, children }) {
    const { auth, cart } = usePage().props;
    const actionClass =
        'flex min-h-11 items-center rounded-full px-3 font-semibold hover:bg-black/10 active:bg-black/15';

    return (
        <div className="min-h-dvh">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-full focus:bg-card focus:px-4 focus:py-2"
            >
                Skip to content
            </a>

            <header className="on-accent sticky top-0 z-10 bg-accent text-on-accent">
                <div className="mx-auto max-w-6xl px-4 pt-[env(safe-area-inset-top)]">
                    <div className="flex items-center justify-between gap-2">
                        <Link href={routes.shop()} className="flex min-h-12 items-center text-xl font-black tracking-tight">
                            Ordering System
                        </Link>

                        <nav aria-label="Account" className="flex items-center gap-1">
                            <p
                                className="flex min-h-11 items-center gap-1.5 px-2"
                                aria-label={`${formatCount(cart.count, 'item')} in cart`}
                            >
                                <Icon name="shopping-cart" />
                                <span className="font-bold tabular-nums" aria-hidden="true">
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

                    {band && <div className="pb-3">{band}</div>}
                </div>
            </header>

            <main id="main" className="mx-auto max-w-6xl px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">
                {children}
            </main>
        </div>
    );
}
