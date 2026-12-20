import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import { formatCount } from '../lib/format';
import { routes } from '../lib/routes';

/**
 * The storefront's frame, matching the landing page: soft aurora light at
 * the top of the page, a sticky frosted nav with a collapsible small-screen
 * menu, the cart count and account links.
 */
export default function StorefrontLayout({ children }) {
    const { auth, cart } = usePage().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const actionClass =
        'flex min-h-11 items-center rounded-full px-4 font-semibold hover:bg-black/5 dark:hover:bg-white/10';
    const mobileActionClass =
        'flex min-h-11 w-full items-center justify-start rounded-xl px-3 text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/10';

    function closeMobileMenu() {
        setMobileMenuOpen(false);
    }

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
                <div className="glass-solid glass-nav mx-auto max-w-6xl rounded-2xl p-1.5 sm:rounded-[1.75rem] xl:rounded-full">
                    <div className="flex items-center gap-1 pl-2 sm:pl-3">
                        <Link href={routes.home()} aria-label="Kristal home" className="flex min-h-11 items-center">
                            <Logo />
                        </Link>

                        <nav aria-label="Primary" className="ml-auto hidden items-center gap-1 xl:flex">
                            <Link href={routes.shop()} className={actionClass}>Shop</Link>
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

                        <Link
                            href={routes.cart()}
                            className="flex min-h-11 items-center gap-1.5 rounded-full px-3"
                            aria-label={`${formatCount(cart.count, 'item')} in cart`}
                        >
                            <Icon name="shopping-cart" />
                            <span className="font-bold tabular-nums" aria-hidden="true">
                                {cart.count}
                            </span>
                        </Link>
                        <button
                            type="button"
                            className="flex size-11 items-center justify-center rounded-full hover:bg-surface xl:hidden"
                            aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-navigation"
                            onClick={() => setMobileMenuOpen((open) => !open)}
                        >
                            <Icon name={mobileMenuOpen ? 'x' : 'menu'} />
                        </button>
                    </div>

                    <nav
                        id="mobile-navigation"
                        aria-label="Mobile primary"
                        className={`${mobileMenuOpen ? 'grid' : 'hidden'} grid-cols-2 gap-1 border-t border-line px-2 py-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:hidden`}
                    >
                        <Link href={routes.shop()} onClick={closeMobileMenu} className={mobileActionClass}>Shop</Link>
                        {auth.user ? (
                            <>
                                {auth.user.role === 'admin' && (
                                    <Link href={routes.adminUsers()} onClick={closeMobileMenu} className={mobileActionClass}>Users</Link>
                                )}
                                {(auth.user.role === 'admin' || auth.user.role === 'employee') && (
                                    <Link href={routes.catalog()} onClick={closeMobileMenu} className={mobileActionClass}>Catalog</Link>
                                )}
                                {(auth.user.role === 'admin' || auth.user.role === 'employee') && (
                                    <Link href={routes.inventory()} onClick={closeMobileMenu} className={mobileActionClass}>Inventory</Link>
                                )}
                                {(auth.user.role === 'admin' || auth.user.role === 'employee') && (
                                    <Link href={routes.reports()} onClick={closeMobileMenu} className={mobileActionClass}>Reports</Link>
                                )}
                                {auth.user.role === 'admin' && (
                                    <Link href={routes.logs()} onClick={closeMobileMenu} className={mobileActionClass}>Logs</Link>
                                )}
                                <Link href={routes.orders()} onClick={closeMobileMenu} className={mobileActionClass}>Orders</Link>
                                <Link href={routes.profile()} onClick={closeMobileMenu} className={mobileActionClass}>Profile</Link>
                                <Link href={routes.logout()} method="post" as="button" onClick={closeMobileMenu} className={mobileActionClass}>
                                    Log Out
                                </Link>
                            </>
                        ) : (
                            <Link
                                href={routes.login()}
                                onClick={closeMobileMenu}
                                className={`${mobileActionClass} bg-ink text-page hover:opacity-90`}
                            >
                                Log In
                            </Link>
                        )}
                    </nav>
                </div>
            </header>

            <main id="main" className="mx-auto max-w-6xl px-3 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-4 sm:pt-6">
                {children}
            </main>
        </div>
    );
}
