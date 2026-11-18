import { Head, Link, usePage } from '@inertiajs/react';
import { useRef } from 'react';
import Icon from '../components/Icon';
import ProductImage from '../components/ProductImage';
import { formatCount, formatPrice } from '../lib/format';
import { routes } from '../lib/routes';
import { useReveal } from '../lib/useReveal';

const HEADLINE = ['Shopping,', 'crystal', 'clear.'];

const steps = [
    { icon: 'search', title: 'Find it', text: 'Search or browse by category. Stock is shown on every product.' },
    { icon: 'shopping-cart', title: 'Add it', text: 'One tap adds to your cart. Change the quantity any time.' },
    { icon: 'package', title: 'Order it', text: 'Log in, review your cart and place your order in minutes.' },
];

function shopUrl(categoryId = null) {
    return categoryId ? `${routes.shop()}?category=${categoryId}` : routes.shop();
}

/** A section that fades up into place when it scrolls into view. */
function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...props }) {
    const ref = useReveal();

    return (
        <Tag ref={ref} className={`reveal ${className}`} style={{ '--delay': `${delay}ms` }} {...props}>
            {children}
        </Tag>
    );
}

/** The glass navigation bar that floats over the page. */
function GlassNav() {
    const { auth, cart } = usePage().props;
    const linkClass = 'flex min-h-11 items-center rounded-full px-4 font-semibold hover:bg-black/5 dark:hover:bg-white/10';

    return (
        <header className="fixed inset-x-0 top-0 z-20 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
            <nav
                aria-label="Main"
                className="glass-solid glass-nav mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full py-1.5 pr-1.5 pl-5"
            >
                <Link href={routes.home()} className="text-lg font-black tracking-tight">
                    Ordering System
                </Link>
                <div className="flex items-center gap-1">
                    <Link href={routes.shop()} className={`${linkClass} max-sm:hidden`}>
                        Shop
                    </Link>
                    <Link
                        href={routes.shop()}
                        className={`${linkClass} gap-1.5`}
                        aria-label={`${formatCount(cart.count, 'item')} in cart`}
                    >
                        <Icon name="shopping-cart" />
                        <span className="tabular-nums" aria-hidden="true">
                            {cart.count}
                        </span>
                    </Link>
                    {auth.user ? (
                        <Link href={routes.logout()} method="post" as="button" className={linkClass}>
                            Log Out
                        </Link>
                    ) : (
                        <Link
                            href={routes.login()}
                            className="flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-page hover:opacity-90"
                        >
                            Log In
                        </Link>
                    )}
                </div>
            </nav>
        </header>
    );
}

/** A product as a floating glass card in the hero. */
function FloatingCard({ product, className, delay }) {
    return (
        <Link
            href={routes.product(product.id)}
            className={`float glass-solid absolute block w-44 rounded-3xl p-2.5 sm:w-52 ${className}`}
            style={{ '--float-delay': `${delay}s` }}
        >
            <ProductImage product={product} className="rounded-2xl" />
            <p className="mt-2 truncate px-1 text-sm font-semibold">{product.name}</p>
            <p className="px-1 pb-1 font-black text-accent-ink tabular-nums">{formatPrice(product.price)}</p>
        </Link>
    );
}

function Hero({ featured, stats }) {
    const stageRef = useRef(null);

    // Lean the card stack toward the pointer (mouse only; touch keeps it still).
    function tilt(event) {
        if (event.pointerType !== 'mouse' || !stageRef.current) {
            return;
        }

        const box = stageRef.current.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        stageRef.current.style.setProperty('--ry', `${x * 14}deg`);
        stageRef.current.style.setProperty('--rx', `${y * -14}deg`);
    }

    function resetTilt() {
        stageRef.current?.style.setProperty('--ry', '0deg');
        stageRef.current?.style.setProperty('--rx', '0deg');
    }

    const [first, second, third] = featured;

    return (
        <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-32 pb-16 lg:grid-cols-[1.1fr_1fr] lg:pt-40 lg:pb-24">
            <div className="text-center lg:text-left">
                <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold">
                    <Icon name="sparkles" className="size-4 text-accent-ink" />
                    {stats.inStock} products in stock today
                </p>

                <h1 className="mt-6 text-5xl leading-[1.02] font-black tracking-tight sm:text-7xl">
                    {HEADLINE.map((word, index) => (
                        <span key={word} className="word-rise mr-[0.22em]" style={{ '--i': index }}>
                            <span className={index === 1 ? 'text-gradient' : ''}>{word}</span>
                        </span>
                    ))}
                </h1>

                <p
                    className="word-rise mx-auto mt-6 max-w-md text-lg font-medium text-ink/80 sm:text-xl lg:mx-0"
                    style={{ '--i': HEADLINE.length + 1 }}
                >
                    Everything for home, school and work, in one clear store. See the stock, tap to add, order in minutes.
                </p>

                <div className="word-rise mt-8 w-full" style={{ '--i': HEADLINE.length + 2 }}>
                    <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
                    <Link
                        href={routes.shop()}
                        className="group flex min-h-12 items-center gap-2 rounded-full bg-accent px-7 text-lg font-bold text-on-accent shadow-lg shadow-accent/30 transition hover:scale-[1.03] active:scale-[0.98]"
                    >
                        Start Shopping
                        <Icon name="arrow-right" className="size-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <a href="#categories" className="glass flex min-h-12 items-center rounded-full px-7 text-lg font-semibold">
                        Browse Categories
                    </a>
                    </div>
                </div>
            </div>

            {first && (
                <div
                    ref={stageRef}
                    onPointerMove={tilt}
                    onPointerLeave={resetTilt}
                    className="tilt-stage relative mx-auto h-80 w-full max-w-md sm:h-[26rem]"
                    aria-label="Featured products"
                    role="group"
                >
                    <div className="tilt-card relative size-full">
                        <div className="glass-solid absolute inset-6 rounded-[2.5rem]" aria-hidden="true" />
                        <FloatingCard product={first} delay={0} className="top-2 left-1/2 z-10 -translate-x-1/2" />
                        {second && <FloatingCard product={second} delay={1.5} className="bottom-0 left-0 -rotate-6" />}
                        {third && <FloatingCard product={third} delay={3} className="right-0 bottom-6 rotate-6 max-sm:hidden" />}
                    </div>
                </div>
            )}
        </section>
    );
}

function CategoryMarquee({ categories }) {
    if (categories.length === 0) {
        return null;
    }

    // The list is drawn twice so the strip loops without a gap.
    const loop = [...categories, ...categories, ...categories, ...categories];

    return (
        <div className="marquee overflow-hidden py-4" aria-hidden="true">
            <div className="marquee-track gap-3">
                {loop.map((category, index) => (
                    <span key={index} className="glass-solid rounded-full px-5 py-2 font-semibold whitespace-nowrap">
                        {category.name}
                    </span>
                ))}
            </div>
        </div>
    );
}

function Bento({ categories, stats }) {
    return (
        <section id="categories" aria-labelledby="categories-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20">
            <Reveal className="text-center">
                <h2 id="categories-title" className="text-4xl font-black tracking-tight sm:text-5xl">
                    Pick a category. <span className="text-ink-muted">Any category.</span>
                </h2>
            </Reveal>

            <div className="mt-12 grid auto-rows-[minmax(10rem,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Reveal className="sm:col-span-2 lg:row-span-2">
                    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] bg-accent p-8 text-on-accent">
                        <div aria-hidden="true" className="absolute -top-20 -right-20 size-72 rounded-full bg-white/25 blur-2xl" />
                        <p className="relative text-lg font-semibold">The whole store</p>
                        <div className="relative">
                            <p className="text-8xl leading-none font-black tracking-tighter tabular-nums">{stats.products}</p>
                            <p className="mt-2 text-xl font-semibold">products, {stats.inStock} ready to ship</p>
                            <Link
                                href={routes.shop()}
                                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-on-accent px-6 font-bold text-accent"
                            >
                                Browse all
                                <Icon name="arrow-right" className="size-4" />
                            </Link>
                        </div>
                    </div>
                </Reveal>

                {categories.map((category, index) => (
                    <Reveal
                        key={category.id}
                        delay={(index + 1) * 90}
                        className={categories.length % 2 === 1 && index === categories.length - 1 ? 'sm:col-span-2' : ''}
                    >
                        <Link
                            href={shopUrl(category.id)}
                            className="glass group flex h-full flex-col justify-between rounded-[2rem] p-6 transition duration-500 hover:-translate-y-1"
                        >
                            <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-tint text-accent-ink">
                                <Icon name="package" />
                            </span>
                            <span>
                                <span className="block text-2xl font-bold tracking-tight">{category.name}</span>
                                <span className="mt-1 flex items-center gap-1 text-ink-muted">
                                    {formatCount(category.productCount, 'product')}
                                    <Icon
                                        name="arrow-right"
                                        className="size-4 opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                                    />
                                </span>
                            </span>
                        </Link>
                    </Reveal>
                ))}
            </div>
        </section>
    );
}

function Showcase({ featured }) {
    if (featured.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="showcase-title" className="py-20">
            <Reveal className="mx-auto max-w-6xl px-4">
                <h2 id="showcase-title" className="text-4xl font-black tracking-tight sm:text-5xl">
                    Worth a closer look.
                </h2>
                <p className="mt-2 text-lg text-ink-muted">Our top picks, all in stock right now.</p>
            </Reveal>

            <ul className="mx-auto mt-10 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 [scrollbar-width:none]">
                {featured.map((product, index) => (
                    <Reveal as="li" key={product.id} delay={index * 80} className="w-64 shrink-0 snap-start">
                        <Link
                            href={routes.product(product.id)}
                            className="glass group block rounded-[2rem] p-3 transition duration-500 hover:-translate-y-1.5"
                        >
                            <div className="overflow-hidden rounded-[1.5rem]">
                                <ProductImage
                                    product={product}
                                    className="rounded-[1.5rem] transition-transform duration-700 group-hover:scale-105"
                                />
                            </div>
                            <p className="mt-3 px-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                                {product.category}
                            </p>
                            <p className="truncate px-2 text-lg font-bold">{product.name}</p>
                            <p className="px-2 pb-2 text-xl font-black text-accent-ink tabular-nums">
                                {formatPrice(product.price)}
                            </p>
                        </Link>
                    </Reveal>
                ))}
            </ul>
        </section>
    );
}

function HowItWorks() {
    return (
        <section aria-labelledby="steps-title" className="mx-auto max-w-6xl px-4 py-20">
            <Reveal className="text-center">
                <h2 id="steps-title" className="text-4xl font-black tracking-tight sm:text-5xl">
                    Three taps. <span className="text-gradient">Done.</span>
                </h2>
            </Reveal>

            <ol className="mt-12 grid gap-4 md:grid-cols-3">
                {steps.map((step, index) => (
                    <Reveal as="li" key={step.title} delay={index * 120} className="glass rounded-[2rem] p-8">
                        <span className="flex items-center justify-between">
                            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-on-accent">
                                <Icon name={step.icon} className="size-6" />
                            </span>
                            <span className="text-5xl font-black text-ink/10 tabular-nums" aria-hidden="true">
                                0{index + 1}
                            </span>
                        </span>
                        <h3 className="mt-6 text-2xl font-bold">{step.title}</h3>
                        <p className="mt-2 text-ink-muted">{step.text}</p>
                    </Reveal>
                ))}
            </ol>
        </section>
    );
}

function FinalCall() {
    return (
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-24">
            <Reveal className="glass-solid relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center sm:px-16">
                <div aria-hidden="true" className="aurora aurora-drift -top-24 -left-10 size-72 [--aurora-color:var(--aurora-1)]" />
                <div aria-hidden="true" className="aurora aurora-drift -right-10 -bottom-24 size-72 [--aurora-color:var(--aurora-2)]" />
                <div className="relative">
                    <h2 className="text-4xl font-black tracking-tight sm:text-6xl">Ready when you are.</h2>
                    <p className="mx-auto mt-4 max-w-md text-lg text-ink-muted">
                        Everything is in stock and one tap away.
                    </p>
                    <Link
                        href={routes.shop()}
                        className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-8 text-lg font-bold text-page transition hover:scale-[1.03]"
                    >
                        Open the Shop
                        <Icon name="arrow-right" className="size-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-ink-muted">
                        {['Live stock levels', 'Secure log in', 'Edit your cart any time'].map((perk) => (
                            <li key={perk} className="flex items-center gap-1.5">
                                <Icon name="check" className="size-4 text-success" />
                                {perk}
                            </li>
                        ))}
                    </ul>
                </div>
            </Reveal>
        </section>
    );
}

export default function Landing({ featured, categories, stats }) {
    return (
        <div className="relative min-h-dvh overflow-x-clip">
            <Head title="Welcome" />

            {/* Fixed aurora light behind every glass panel. */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="aurora top-[-10%] left-[-10%] size-[38rem] [--aurora-color:var(--aurora-1)]" />
                <div className="aurora top-[20%] right-[-15%] size-[34rem] [--aurora-color:var(--aurora-2)]" />
                <div className="aurora bottom-[-15%] left-[25%] size-[30rem] [--aurora-color:var(--aurora-3)]" />
            </div>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-full focus:bg-card focus:px-4 focus:py-2"
            >
                Skip to content
            </a>

            <GlassNav />

            <main id="main">
                <Hero featured={featured} stats={stats} />
                <CategoryMarquee categories={categories} />
                <Bento categories={categories} stats={stats} />
                <Showcase featured={featured} />
                <HowItWorks />
                <FinalCall />
            </main>

            <footer className="pb-[calc(2rem+env(safe-area-inset-bottom))] text-center text-sm text-ink-muted">
                © {new Date().getFullYear()} Ordering System
            </footer>
        </div>
    );
}
