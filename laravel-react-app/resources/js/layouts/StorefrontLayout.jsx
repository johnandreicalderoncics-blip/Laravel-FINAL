import { Link, usePage } from '@inertiajs/react';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import { formatCount } from '../lib/format';
import { routes } from '../lib/routes';

/**
 * The storefront's frame, matching the landing page: soft aurora light at
 * the top of the page, a sticky frosted nav pill with the Kristal logo, cart
 * count and account action, then the page content.
 *
 * The cart count is a status, not a link, until the Cart page exists.
 */
export default function StorefrontLayout({ children }) {
    const { auth, cart } = usePage().props;
    const actionClass =
        'flex min-h-11 items-center rounded-full px-4 font-semibold hover:bg-black/5 dark:hover:bg-white/10';

    return (
        <div className="relative min-h-dvh overflow-x-clip">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[60rem] overflow-hidden">
                <div className="aurora top-[-18rem] left-[-12rem] size-[40rem] [--aurora-color:var(--aurora-1)]" />
                <div className="aurora top-[-14rem] right-[-14rem] size-[36rem] [--aurora-color:var(--aurora-2)]" />
            </div>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-full focus:bg-card focus:px-4 focus:py-2"
            >
                Skip to content
            </a>

            <header className="sticky top-0 z-20 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
                <div className="glass-solid glass-nav mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full py-1.5 pr-1.5 pl-4">
                    <Link href={routes.home()} aria-label="Kristal home" className="flex min-h-11 items-center">
                        <Logo />
                    </Link>

                    <nav aria-label="Account" className="flex items-center gap-1">
                        <Link href={routes.shop()} className={`${actionClass} max-sm:hidden`}>
                            Shop
                        </Link>
                        <Link
                            href={routes.cart()}
                            className="flex min-h-11 items-center gap-1.5 px-3"
                            aria-label={`${formatCount(cart.count, 'item')} in cart`}
                        >
                            <Icon name="shopping-cart" />
                            <span className="font-bold tabular-nums" aria-hidden="true">
                                {cart.count}
                            </span>
                        </Link>

                        {auth.user ? (
                            <>
                                {auth.user.role === 'admin' && (
                                    <Link href={routes.adminUsers()} className={actionClass}>Users</Link>
                                )}
                                {(auth.user.role === 'admin' || auth.user.role === 'employee') && (
                                    <Link href={routes.catalog()} className={actionClass}>Catalog</Link>
                                )}
                                {(auth.user.role === 'admin' || auth.user.role === 'employee') && (
                                    <Link href={routes.inventory()} className={actionClass}>Inventory</Link>
                                )}
                                {(auth.user.role === 'admin' || auth.user.role === 'employee') && (
                                    <Link href={routes.reports()} className={actionClass}>Reports</Link>
                                )}
                                {auth.user.role === 'admin' && (
                                    <Link href={routes.logs()} className={actionClass}>Logs</Link>
                                )}
                                <Link href={routes.orders()} className={actionClass}>Orders</Link>
                                <Link href={routes.profile()} className={actionClass}>Profile</Link>
                                <Link href={routes.logout()} method="post" as="button" className={actionClass}>
                                    Log Out
                                </Link>
                            </>
                        ) : (
                            <Link
                                href={routes.login()}
                                className="flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-page hover:opacity-90"
                            >
                                Log In
                            </Link>
                        )}
                    </nav>
                </div>
            </header>

            <main id="main" className="mx-auto max-w-6xl px-4 pt-6 pb-[calc(2rem+env(safe-area-inset-bottom))]">
                {children}
            </main>
        </div>
    );
}
