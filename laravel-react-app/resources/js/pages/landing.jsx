import { Head, Link, router, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import GlassIcon from "../components/GlassIcon";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import ProductCard from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import { formatCount, formatPrice } from "../lib/format";
import { routes } from "../lib/routes";
import { useReveal } from "../lib/useReveal";

/** Market colors, cycled across the category icons. */
const TONES = [
    "var(--mk-green)",
    "var(--mk-orange)",
    "var(--mk-sky)",
    "var(--mk-grape)",
    "var(--mk-berry)",
    "var(--mk-honey)",
];

/** Icon for a category, picked from words in its name. */
const CATEGORY_ICONS = [
    [/electron|gadget|tech|computer/i, "cpu"],
    [/home|kitchen|house|living/i, "home"],
    [/school|office|book|station/i, "pencil"],
    [/apparel|cloth|fashion|wear/i, "shirt"],
];

const PERKS = [
    {
        icon: "zap",
        tone: "var(--mk-honey)",
        title: "Live stock",
        text: "Every item shows exactly what is left.",
    },
    {
        icon: "shopping-cart",
        tone: "var(--mk-sky)",
        title: "Easy cart",
        text: "Change quantities whenever you like.",
    },
    {
        icon: "shield-check",
        tone: "var(--mk-green)",
        title: "Secure checkout",
        text: "Log in and order in minutes.",
    },
];

/** A block that fades up into place the first time it scrolls into view. */
function Reveal({ as: Tag = "div", className = "", children, ...props }) {
    const ref = useReveal();

    return (
        <Tag ref={ref} className={`reveal ${className}`} {...props}>
            {children}
        </Tag>
    );
}

function categoryIcon(name) {
    return CATEGORY_ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? "tag";
}

function shopUrl(categoryId = null) {
    return categoryId
        ? `${routes.shop()}?category=${categoryId}`
        : routes.shop();
}

/** Time left until midnight, as [hh, mm, ss], ticking every second. */
function useMidnightCountdown() {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);

        return () => clearInterval(timer);
    }, []);

    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const seconds = Math.max(0, Math.floor((midnight - now) / 1000));

    return [
        Math.floor(seconds / 3600),
        Math.floor((seconds % 3600) / 60),
        seconds % 60,
    ].map((part) => String(part).padStart(2, "0"));
}

/** Floating glass header with the logo, a wide search bar, cart and account. */
function MarketHeader() {
    const { auth, cart } = usePage().props;
    const [query, setQuery] = useState("");

    function search(event) {
        event.preventDefault();
        router.get(routes.shop(), query.trim() ? { q: query.trim() } : {});
    }

    return (
        <header className="sticky top-0 z-20 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
            <div className="glass-solid glass-nav mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 rounded-[1.75rem] p-2 pl-4 sm:flex-nowrap sm:rounded-full">
                <Link
                    href={routes.home()}
                    aria-label="Kristal home"
                    className="flex min-h-11 items-center"
                >
                    <Logo />
                </Link>

                <form
                    role="search"
                    onSubmit={search}
                    className="relative order-last w-full sm:order-none sm:flex-1"
                >
                    <Icon
                        name="search"
                        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted"
                    />
                    <input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search for products"
                        aria-label="Search products"
                        className="min-h-11 w-full rounded-full border border-line bg-surface pr-24 pl-11 placeholder:text-ink-muted focus:bg-card"
                    />
                    <button
                        type="submit"
                        className="absolute top-1 right-1 bottom-1 rounded-full bg-accent px-4 text-sm font-bold text-on-accent hover:brightness-110"
                    >
                        Search
                    </button>
                </form>

                <nav
                    aria-label="Account"
                    className="ml-auto flex items-center gap-1 sm:ml-0"
                >
                    <Link
                        href={routes.shop()}
                        className="relative flex size-11 items-center justify-center rounded-full hover:bg-surface"
                        aria-label={`${formatCount(cart.count, "item")} in cart`}
                    >
                        <Icon name="shopping-cart" />
                        {cart.count > 0 && (
                            <span
                                aria-hidden="true"
                                className="absolute top-0.5 right-0.5 min-w-5 rounded-full bg-deal-fill px-1 text-center text-xs leading-5 font-bold text-white tabular-nums"
                            >
                                {cart.count}
                            </span>
                        )}
                    </Link>
                    {auth.user ? (
                        <Link
                            href={routes.logout()}
                            method="post"
                            as="button"
                            className="flex min-h-11 items-center rounded-full px-4 font-semibold hover:bg-surface"
                        >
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
                </nav>
            </div>
        </header>
    );
}

/** Banner block: one big gradient promo plus two glass shortcut tiles. */
function Banners({ featured, stats }) {
    const [hero, second] = featured;
    const stageRef = useRef(null);

    // Lean the card stack toward the pointer (mouse only; touch stays still).
    function tilt(event) {
        if (event.pointerType !== "mouse" || !stageRef.current) {
            return;
        }

        const box = stageRef.current.getBoundingClientRect();
        stageRef.current.style.setProperty(
            "--ry",
            `${((event.clientX - box.left) / box.width - 0.5) * 16}deg`,
        );
        stageRef.current.style.setProperty(
            "--rx",
            `${((event.clientY - box.top) / box.height - 0.5) * -16}deg`,
        );
    }

    function resetTilt() {
        stageRef.current?.style.setProperty("--ry", "0deg");
        stageRef.current?.style.setProperty("--rx", "0deg");
    }

    return (
        <section
            aria-label="Promotions"
            className="grid gap-4 lg:grid-cols-[2fr_1fr]"
        >
            <div className="slide-in relative overflow-hidden rounded-[2rem] bg-[linear-gradient(120deg,#2f4cf0,#6d3df2_60%,#9b4dff)] p-7 text-white shadow-xl shadow-indigo-500/20 sm:p-10">
                <div
                    aria-hidden="true"
                    className="aurora -top-24 -right-20 size-96 opacity-60 [--aurora-color:#5eead4]"
                />
                <div
                    aria-hidden="true"
                    className="aurora -bottom-32 left-1/3 size-96 opacity-50 [--aurora-color:#fb923c]"
                />

                <div className="relative grid items-center gap-8 sm:grid-cols-[1.25fr_1fr]">
                    <div>
                        <p className="slide-in inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-sm font-semibold">
                            <span className="size-2 rounded-full bg-[#6ee7b7]" />
                            {stats.inStock} items in stock today
                        </p>
                        <h1 className="mt-5 font-display text-4xl leading-[1.05] font-bold tracking-tight sm:text-6xl">
                            {["Your", "everyday", "market,", "online."].map(
                                (word, index) => (
                                    <span
                                        key={word}
                                        className="word-rise mr-[0.25em]"
                                        style={{ "--i": index + 2 }}
                                    >
                                        {word}
                                    </span>
                                ),
                            )}
                        </h1>
                        <p
                            className="slide-in mt-4 max-w-sm text-lg text-white/90"
                            style={{ "--delay": "500ms" }}
                        >
                            Browse {formatCount(stats.products, "product")} with
                            live stock and a cart that keeps up.
                        </p>
                        <Link
                            href={routes.shop()}
                            style={{ "--delay": "650ms" }}
                            className="slide-in group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-lg font-bold text-[#2f2a8f] shadow-lg transition hover:scale-[1.03]"
                        >
                            Start shopping
                            <Icon
                                name="arrow-right"
                                className="size-5 transition-transform group-hover:translate-x-1"
                            />
                        </Link>
                    </div>

                    <div
                        ref={stageRef}
                        onPointerMove={tilt}
                        onPointerLeave={resetTilt}
                        className="tilt-stage relative h-72 max-sm:hidden"
                    >
                        <div className="tilt-card relative size-full">
                            {second && (
                                <Link
                                    href={routes.product(second.id)}
                                    style={{ "--delay": "550ms" }}
                                    className="fan-in absolute top-0 right-0 w-40 rotate-6 rounded-3xl border border-white/40 bg-white/20 p-2 shadow-2xl"
                                >
                                    <ProductImage
                                        product={second}
                                        className="rounded-2xl"
                                    />
                                </Link>
                            )}
                            {hero && (
                                <Link
                                    href={routes.product(hero.id)}
                                    style={{ "--delay": "400ms" }}
                                    className="fan-in absolute bottom-0 left-0 w-48 -rotate-3 rounded-3xl border border-white/50 bg-white/25 p-2.5 shadow-2xl transition hover:-rotate-1"
                                >
                                    <ProductImage
                                        product={hero}
                                        className="rounded-2xl"
                                    />
                                    <p className="mt-2 truncate px-1 text-sm font-semibold">
                                        {hero.name}
                                    </p>
                                    <p className="px-1 font-bold tabular-nums">
                                        {formatPrice(hero.price)}
                                    </p>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <Link
                    href={`${routes.shop()}?in_stock=1`}
                    style={{ "--delay": "250ms" }}
                    className="slide-in glass-solid group flex items-center gap-5 rounded-[2rem] p-6 transition hover:-translate-y-1 hover:shadow-xl"
                >
                    <GlassIcon
                        name="truck"
                        tone="var(--mk-green)"
                        className="size-16"
                        iconClassName="size-7"
                    />
                    <span>
                        <span className="block text-sm font-semibold text-ink-muted">
                            Ready to ship
                        </span>
                        <span className="block font-display text-2xl font-bold">
                            In stock now
                        </span>
                        <span className="mt-1 flex items-center gap-1 text-sm font-semibold text-accent-ink">
                            See {stats.inStock} items{" "}
                            <Icon name="arrow-right" className="size-4" />
                        </span>
                    </span>
                </Link>
                <Link
                    href={`${routes.shop()}?sort=price_asc`}
                    style={{ "--delay": "380ms" }}
                    className="slide-in glass-solid group flex items-center gap-5 rounded-[2rem] p-6 transition hover:-translate-y-1 hover:shadow-xl"
                >
                    <GlassIcon
                        name="tag"
                        tone="var(--mk-berry)"
                        className="size-16"
                        iconClassName="size-7"
                    />
                    <span>
                        <span className="block text-sm font-semibold text-ink-muted">
                            Budget finds
                        </span>
                        <span className="block font-display text-2xl font-bold">
                            Lowest prices
                        </span>
                        <span className="mt-1 flex items-center gap-1 text-sm font-semibold text-accent-ink">
                            Cheapest first{" "}
                            <Icon name="arrow-right" className="size-4" />
                        </span>
                    </span>
                </Link>
            </div>
        </section>
    );
}

function SectionTitle({ id, children, action }) {
    return (
        <div className="mb-5 flex items-end justify-between gap-4">
            <h2
                id={id}
                className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
            >
                {children}
            </h2>
            {action}
        </div>
    );
}

function SeeAll({ href = routes.shop() }) {
    return (
        <Link
            href={href}
            className="flex min-h-11 items-center gap-1 font-semibold text-accent-ink hover:underline"
        >
            See all <Icon name="arrow-right" className="size-4" />
        </Link>
    );
}

/** Category grid with a glass icon in a market color for each aisle. */
function Categories({ categories }) {
    if (categories.length === 0) {
        return null;
    }

    return (
        <Reveal
            as="section"
            aria-labelledby="categories-title"
            className="glass-solid rounded-[2rem] p-5 sm:p-7"
        >
            <SectionTitle id="categories-title" action={<SeeAll />}>
                Shop by category
            </SectionTitle>
            <ul className="stagger grid grid-cols-2 gap-3 sm:grid-cols-4">
                {categories.map((category, index) => (
                    <li key={category.id}>
                        <Link
                            href={shopUrl(category.id)}
                            className="group flex items-center gap-4 rounded-2xl p-3 transition hover:bg-surface"
                        >
                            <GlassIcon
                                name={categoryIcon(category.name)}
                                tone={TONES[index % TONES.length]}
                            />
                            <span className="min-w-0">
                                <span className="block leading-tight font-semibold">
                                    {category.name}
                                </span>
                                <span className="text-sm text-ink-muted">
                                    {formatCount(category.productCount, "item")}
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </Reveal>
    );
}

/** "Today's Deals": a countdown to midnight and a sideways rail of picks. */
function Deals({ products }) {
    const [hours, minutes, seconds] = useMidnightCountdown();

    if (products.length === 0) {
        return null;
    }

    return (
        <Reveal
            as="section"
            aria-labelledby="deals-title"
            className="glass-solid rounded-[2rem] p-5 sm:p-7"
        >
            <SectionTitle
                id="deals-title"
                action={<SeeAll href={`${routes.shop()}?sort=price_desc`} />}
            >
                <span className="flex flex-wrap items-center gap-3">
                    <GlassIcon
                        name="zap"
                        tone="var(--mk-orange)"
                        className="size-11"
                        iconClassName="size-5"
                    />
                    Today’s Deals
                    <span
                        role="timer"
                        aria-label={`Ends in ${hours} hours ${minutes} minutes`}
                        className="flex items-center gap-1 text-base"
                    >
                        {[hours, minutes, seconds].map((part, index) => (
                            <span
                                key={index}
                                aria-hidden="true"
                                className="rounded-lg bg-ink px-2 py-0.5 font-sans font-bold text-page tabular-nums"
                            >
                                <span key={part} className="tick">
                                    {part}
                                </span>
                            </span>
                        ))}
                    </span>
                </span>
            </SectionTitle>

            <ul className="rail stagger">
                {products.map((product) => {
                    const stockShare = Math.min(
                        100,
                        Math.round(
                            (product.availableQuantity /
                                Math.max(product.reorderLevel * 3, 1)) *
                                100,
                        ),
                    );

                    return (
                        <li key={product.id}>
                            <Link
                                href={routes.product(product.id)}
                                className="group block rounded-3xl border border-line bg-card p-2.5 transition hover:-translate-y-1 hover:shadow-lg"
                            >
                                <ProductImage
                                    product={product}
                                    className="rounded-2xl"
                                />
                                <p className="mt-2 truncate px-1 text-sm font-semibold group-hover:underline">
                                    {product.name}
                                </p>
                                <p className="px-1 text-lg font-extrabold text-deal tabular-nums">
                                    {formatPrice(product.price)}
                                </p>
                                <div
                                    className="mx-1 mt-2 h-2 overflow-hidden rounded-full bg-surface"
                                    aria-hidden="true"
                                >
                                    <div
                                        className="fill-bar h-full rounded-full bg-[linear-gradient(90deg,var(--mk-orange),var(--mk-honey))]"
                                        style={{
                                            width: `${Math.max(stockShare, 10)}%`,
                                        }}
                                    />
                                </div>
                                <p className="mt-1 px-1 pb-1 text-xs font-semibold text-ink-muted">
                                    {product.availableQuantity} left
                                </p>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </Reveal>
    );
}

function Perks() {
    return (
        <Reveal>
            <ul className="stagger grid gap-4 sm:grid-cols-3">
                {PERKS.map((perk) => (
                    <li
                        key={perk.title}
                        className="glass group flex items-center gap-4 rounded-[1.75rem] p-5"
                    >
                        <GlassIcon name={perk.icon} tone={perk.tone} />
                        <span>
                            <span className="block font-display text-lg font-bold">
                                {perk.title}
                            </span>
                            <span className="text-sm text-ink-muted">
                                {perk.text}
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
        </Reveal>
    );
}

/** "Picked for You": the regular product cards, ready to add to cart. */
function Picks({ products }) {
    if (products.length === 0) {
        return null;
    }

    return (
        <Reveal as="section" aria-labelledby="picks-title">
            <SectionTitle id="picks-title" action={<SeeAll />}>
                Picked for you
            </SectionTitle>
            <ul className="product-grid stagger">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </ul>
            <div className="mt-10 text-center">
                <Link
                    href={routes.shop()}
                    className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-8 text-lg font-bold text-page transition hover:scale-[1.03]"
                >
                    Browse the whole Shop
                    <Icon
                        name="arrow-right"
                        className="size-5 transition-transform group-hover:translate-x-1"
                    />
                </Link>
            </div>
        </Reveal>
    );
}

export default function Landing({ featured, categories, stats }) {
    return (
        <div className="relative min-h-dvh overflow-x-clip">
            <Head title="Welcome" />

            {/* Soft market-colored light behind the top of the page. */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70rem] overflow-hidden"
            >
                <div className="aurora top-[-16rem] left-[-12rem] size-[40rem] [--aurora-color:var(--aurora-1)]" />
                <div className="aurora top-[10rem] right-[-16rem] size-[36rem] [--aurora-color:var(--aurora-2)]" />
                <div className="aurora top-[40rem] left-[20%] size-[30rem] [--aurora-color:var(--aurora-3)]" />
            </div>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-full focus:bg-card focus:px-4 focus:py-2"
            >
                Skip to content
            </a>

            <MarketHeader />

            <main
                id="main"
                className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 sm:gap-10"
            >
                <Banners featured={featured} stats={stats} />
                <Categories categories={categories} />
                <Deals products={featured.slice(0, 6)} />
                <Perks />
                <Picks products={featured} />
            </main>

            <footer className="mx-auto mt-6 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-line px-4 pt-6 pb-[calc(2rem+env(safe-area-inset-bottom))] text-sm text-ink-muted">
                <Logo markClassName="size-6" />
                <span>
                    © {new Date().getFullYear()} Kristal · Your everyday market,
                    online
                </span>
            </footer>
        </div>
    );
}
