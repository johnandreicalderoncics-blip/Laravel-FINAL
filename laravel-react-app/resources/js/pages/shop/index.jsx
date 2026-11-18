import { Head, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon';
import ProductCard from '../../components/ProductCard';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { formatCount, formatPrice } from '../../lib/format';
import { routes } from '../../lib/routes';

const sortOptions = [
    { value: 'featured', label: 'Featured' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'newest', label: 'Newest' },
];

/** Quick price ranges offered above the min/max fields. */
const pricePresets = [
    { label: 'Under ₱500', minPrice: null, maxPrice: 500 },
    { label: '₱500 – ₱1,000', minPrice: 500, maxPrice: 1000 },
    { label: 'Over ₱1,000', minPrice: 1000, maxPrice: null },
];

const TYPING_DELAY_MS = 300;
const PRICE_DELAY_MS = 600;

/**
 * Turn the filters into a query string, leaving out anything at its default
 * so a plain visit to the Shop keeps a clean URL.
 */
function toQuery({ q, category, sort, inStock, minPrice, maxPrice, page }) {
    return {
        ...(q ? { q } : {}),
        ...(category ? { category } : {}),
        ...(sort !== 'featured' ? { sort } : {}),
        ...(inStock ? { in_stock: 1 } : {}),
        ...(minPrice !== null ? { min_price: minPrice } : {}),
        ...(maxPrice !== null ? { max_price: maxPrice } : {}),
        ...(page > 1 ? { page } : {}),
    };
}

/** A number field's text as a whole-peso bound, or null when empty. */
function toPrice(text) {
    const value = Number.parseInt(text, 10);

    return Number.isNaN(value) || value < 0 ? null : value;
}

/** One titled group in the filter panel. */
function FilterGroup({ title, children }) {
    return (
        <fieldset className="border-t border-line pt-4 first:border-t-0 first:pt-0">
            <legend className="mb-2 text-xs font-bold tracking-wider text-ink-muted uppercase">{title}</legend>
            {children}
        </fieldset>
    );
}

export default function ShopIndex({ products, total, hasMore, page, filters, categories, priceRange }) {
    const [search, setSearch] = useState(filters.q);
    const [minText, setMinText] = useState(filters.minPrice ?? '');
    const [maxText, setMaxText] = useState(filters.maxPrice ?? '');
    const [isLoading, setIsLoading] = useState(false);
    const [hasFailed, setHasFailed] = useState(false);
    const lastVisit = useRef(null);

    const hasPrice = filters.minPrice !== null || filters.maxPrice !== null;
    const hasFilters = filters.q !== '' || filters.category !== null || filters.inStock || hasPrice;
    const activeFilterCount = [filters.category !== null, filters.inStock, hasPrice].filter(Boolean).length;
    const categoryName = categories.find((category) => category.id === filters.category)?.name;

    function visit(changes) {
        const next = { ...filters, page: 1, ...changes };
        lastVisit.current = changes;
        setHasFailed(false);

        router.get(routes.shop(), toQuery(next), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
            onNetworkError: () => {
                setHasFailed(true);

                return false;
            },
        });
    }

    // Search as the visitor types, after a short pause.
    useEffect(() => {
        if (search === filters.q) {
            return;
        }

        const timer = setTimeout(() => visit({ q: search }), TYPING_DELAY_MS);

        return () => clearTimeout(timer);
    }, [search]);

    // Apply the typed price range after a slightly longer pause.
    useEffect(() => {
        const minPrice = toPrice(minText);
        const maxPrice = toPrice(maxText);

        if (minPrice === filters.minPrice && maxPrice === filters.maxPrice) {
            return;
        }

        const timer = setTimeout(() => visit({ minPrice, maxPrice }), PRICE_DELAY_MS);

        return () => clearTimeout(timer);
    }, [minText, maxText]);

    function setPrice(minPrice, maxPrice) {
        setMinText(minPrice ?? '');
        setMaxText(maxPrice ?? '');
        visit({ minPrice, maxPrice });
    }

    function clearFilters() {
        setSearch('');
        setMinText('');
        setMaxText('');
        visit({ q: '', category: null, inStock: false, minPrice: null, maxPrice: null });
    }

    const optionClass = (isSelected) =>
        `flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left font-medium transition ${
            isSelected ? 'bg-accent text-on-accent font-bold' : 'hover:bg-black/5 dark:hover:bg-white/10'
        }`;

    const filterPanel = (
        <div className="space-y-4">
            <FilterGroup title="Category">
                <ul className="space-y-0.5">
                    <li>
                        <button
                            type="button"
                            className={optionClass(filters.category === null)}
                            aria-pressed={filters.category === null}
                            onClick={() => visit({ category: null })}
                        >
                            All categories
                        </button>
                    </li>
                    {categories.map((category) => (
                        <li key={category.id}>
                            <button
                                type="button"
                                className={optionClass(filters.category === category.id)}
                                aria-pressed={filters.category === category.id}
                                onClick={() => visit({ category: category.id })}
                            >
                                {category.name}
                                {filters.category === category.id && <Icon name="check" className="size-4" />}
                            </button>
                        </li>
                    ))}
                </ul>
            </FilterGroup>

            <FilterGroup title="Price">
                <div className="flex flex-wrap gap-1.5">
                    {pricePresets.map((preset) => {
                        const isSelected = filters.minPrice === preset.minPrice && filters.maxPrice === preset.maxPrice;

                        return (
                            <button
                                key={preset.label}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => (isSelected ? setPrice(null, null) : setPrice(preset.minPrice, preset.maxPrice))}
                                className={`min-h-9 rounded-full border px-3 text-sm font-semibold transition ${
                                    isSelected ? 'border-accent bg-accent-tint' : 'border-line hover:border-ink-muted'
                                }`}
                            >
                                {preset.label}
                            </button>
                        );
                    })}
                </div>
                <div className="mt-3 flex items-center gap-2">
                    <label className="flex-1">
                        <span className="sr-only">Minimum price</span>
                        <input
                            type="number"
                            inputMode="numeric"
                            min="0"
                            value={minText}
                            onChange={(event) => setMinText(event.target.value)}
                            placeholder={`₱${priceRange.min}`}
                            className="min-h-11 w-full rounded-xl border border-line bg-card px-3 tabular-nums"
                        />
                    </label>
                    <span className="text-ink-muted" aria-hidden="true">
                        –
                    </span>
                    <label className="flex-1">
                        <span className="sr-only">Maximum price</span>
                        <input
                            type="number"
                            inputMode="numeric"
                            min="0"
                            value={maxText}
                            onChange={(event) => setMaxText(event.target.value)}
                            placeholder={`₱${priceRange.max}`}
                            className="min-h-11 w-full rounded-xl border border-line bg-card px-3 tabular-nums"
                        />
                    </label>
                </div>
            </FilterGroup>

            <FilterGroup title="Availability">
                <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 font-medium hover:bg-black/5 dark:hover:bg-white/10">
                    In stock only
                    <input
                        type="checkbox"
                        role="switch"
                        checked={filters.inStock}
                        onChange={() => visit({ inStock: !filters.inStock })}
                        className="peer sr-only"
                    />
                    <span
                        aria-hidden="true"
                        className="relative h-7 w-12 shrink-0 rounded-full bg-line transition peer-checked:bg-success peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-ink after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
                    />
                </label>
            </FilterGroup>
        </div>
    );

    // Removable tags for each active filter, shown above the grid.
    const activeTags = [
        categoryName && { label: categoryName, onRemove: () => visit({ category: null }) },
        hasPrice && {
            label:
                filters.minPrice !== null && filters.maxPrice !== null
                    ? `${formatPrice(filters.minPrice)} – ${formatPrice(filters.maxPrice)}`
                    : filters.minPrice !== null
                      ? `From ${formatPrice(filters.minPrice)}`
                      : `Up to ${formatPrice(filters.maxPrice)}`,
            onRemove: () => setPrice(null, null),
        },
        filters.inStock && { label: 'In stock', onRemove: () => visit({ inStock: false }) },
    ].filter(Boolean);

    return (
        <StorefrontLayout>
            <Head title="Shop" />

            {/* Search header */}
            <section className="glass-solid relative overflow-hidden rounded-[2rem] px-5 py-8 sm:px-10 sm:py-10">
                <div aria-hidden="true" className="aurora -top-24 -right-16 size-80 [--aurora-color:var(--aurora-1)]" />
                <div className="relative">
                    <p className="text-sm font-bold tracking-wider text-accent-ink uppercase">Kristal Store</p>
                    <h1 className="mt-1 text-4xl font-black tracking-tight sm:text-5xl">Shop</h1>
                    <p className="mt-1 text-ink-muted">Find what you need in seconds.</p>

                    <div className="relative mt-6 max-w-2xl">
                        <Icon
                            name="search"
                            className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-ink-muted"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search products"
                            aria-label="Search products"
                            maxLength={100}
                            className="min-h-14 w-full rounded-full border border-line bg-card pr-14 pl-13 text-lg text-ink shadow-lg shadow-black/5 transition placeholder:text-ink-muted focus:border-accent [&::-webkit-search-cancel-button]:appearance-none"
                        />
                        {search !== '' && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-black/5 hover:text-ink dark:hover:bg-white/10"
                                onClick={() => setSearch('')}
                            >
                                <Icon name="x" className="size-4" />
                            </button>
                        )}
                    </div>
                </div>
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-[15rem_1fr]">
                {/* Filters: a sticky sidebar on large screens, a fold-out panel on small ones. */}
                <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
                    <div className="glass-solid hidden rounded-[1.5rem] p-4 lg:block">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-lg font-bold">
                                <Icon name="filter" className="size-5" />
                                Filters
                            </h2>
                            {hasFilters && (
                                <button type="button" onClick={clearFilters} className="text-sm font-semibold text-accent-ink hover:underline">
                                    Clear all
                                </button>
                            )}
                        </div>
                        {filterPanel}
                    </div>

                    <details className="glass-solid group rounded-[1.5rem] lg:hidden">
                        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-bold [&::-webkit-details-marker]:hidden">
                            <span className="flex items-center gap-2">
                                <Icon name="filter" className="size-5" />
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="rounded-full bg-accent px-2 text-sm text-on-accent">{activeFilterCount}</span>
                                )}
                            </span>
                            <Icon name="chevron-left" className="size-4 -rotate-90 transition group-open:rotate-90" />
                        </summary>
                        <div className="px-4 pb-4">{filterPanel}</div>
                    </details>
                </aside>

                <div>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <p className="font-medium text-ink-muted" role="status">
                            {formatCount(total, 'product')}
                        </p>

                        <label className="glass-solid flex min-h-11 items-center gap-2 rounded-full pl-4">
                            <span className="text-ink-muted">Sort</span>
                            <select
                                value={filters.sort}
                                onChange={(event) => visit({ sort: event.target.value })}
                                className="min-h-11 rounded-full bg-transparent pr-3 font-semibold"
                            >
                                {sortOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {activeTags.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Active filters">
                            {activeTags.map((tag) => (
                                <li key={tag.label}>
                                    <button
                                        type="button"
                                        onClick={tag.onRemove}
                                        aria-label={`Remove filter: ${tag.label}`}
                                        className="flex min-h-9 items-center gap-1.5 rounded-full bg-accent-tint px-3 text-sm font-semibold hover:brightness-95"
                                    >
                                        {tag.label}
                                        <Icon name="x" className="size-3.5" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {hasFailed && (
                        <div role="alert" className="glass-solid mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                            <div>
                                <p className="font-semibold">Couldn’t load products</p>
                                <p className="text-ink-muted">Check your connection and try again.</p>
                            </div>
                            <button
                                type="button"
                                className="min-h-11 rounded-full bg-accent px-5 font-bold text-on-accent"
                                onClick={() => visit(lastVisit.current ?? {})}
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {products.length > 0 ? (
                        <ul
                            className={`product-grid mt-4 transition-opacity ${isLoading ? 'opacity-50' : ''}`}
                            aria-busy={isLoading}
                        >
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </ul>
                    ) : (
                        <div className="glass-solid mx-auto mt-6 max-w-md rounded-[2rem] p-8 text-center">
                            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent-tint text-accent-ink">
                                <Icon name="search" className="size-7" />
                            </span>
                            {hasFilters ? (
                                <>
                                    <h2 className="mt-4 text-xl font-semibold">
                                        {filters.q !== '' ? `No results for “${filters.q}”` : 'No products match'}
                                    </h2>
                                    <p className="mt-1 text-ink-muted">
                                        {filters.q !== ''
                                            ? 'Check the spelling or try another category.'
                                            : 'Try another category, a wider price range or show out-of-stock products.'}
                                    </p>
                                    <button
                                        type="button"
                                        className="mt-4 min-h-11 rounded-full bg-accent px-5 font-bold text-on-accent"
                                        onClick={clearFilters}
                                    >
                                        Clear Filters
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h2 className="mt-4 text-xl font-semibold">No products yet</h2>
                                    <p className="mt-1 text-ink-muted">Check back soon.</p>
                                </>
                            )}
                        </div>
                    )}

                    {hasMore && (
                        <div className="mt-6 flex justify-center">
                            <button
                                type="button"
                                className="glass-solid min-h-11 rounded-full px-6 font-bold text-ink hover:-translate-y-0.5 disabled:opacity-60"
                                disabled={isLoading}
                                onClick={() => visit({ page: page + 1 })}
                            >
                                Show More
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </StorefrontLayout>
    );
}
