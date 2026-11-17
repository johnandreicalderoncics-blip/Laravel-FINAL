import { Head, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon';
import ProductCard from '../../components/ProductCard';
import StoreHero from '../../components/StoreHero';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { formatCount } from '../../lib/format';
import { routes } from '../../lib/routes';

const sortOptions = [
    { value: 'featured', label: 'Featured' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'newest', label: 'Newest' },
];

const SEARCH_DELAY_MS = 300;

/**
 * Turn the filters into a query string, leaving out anything at its default
 * so a plain visit to the Shop keeps a clean URL.
 */
function toQuery({ q, category, sort, inStock, page }) {
    return {
        ...(q ? { q } : {}),
        ...(category ? { category } : {}),
        ...(sort !== 'featured' ? { sort } : {}),
        ...(inStock ? { in_stock: 1 } : {}),
        ...(page > 1 ? { page } : {}),
    };
}

export default function ShopIndex({ products, total, hasMore, page, filters, categories }) {
    const [search, setSearch] = useState(filters.q);
    const [isLoading, setIsLoading] = useState(false);
    const [hasFailed, setHasFailed] = useState(false);
    const lastVisit = useRef(null);
    const hasFilters = filters.q !== '' || filters.category !== null || filters.inStock;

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

    useEffect(() => {
        if (search === filters.q) {
            return;
        }

        const timer = setTimeout(() => visit({ q: search }), SEARCH_DELAY_MS);

        return () => clearTimeout(timer);
    }, [search]);

    function clearFilters() {
        setSearch('');
        visit({ q: '', category: null, inStock: false });
    }

    const chipClass = (isSelected) =>
        `flex min-h-11 shrink-0 items-center rounded-full border-2 px-4 whitespace-nowrap ${
            isSelected
                ? 'border-accent bg-accent-tint font-bold text-ink'
                : 'border-transparent bg-card font-medium text-ink hover:border-line'
        }`;

    const searchField = (
        <div className="relative">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-muted" />
            <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                maxLength={100}
                className="min-h-11 w-full rounded-full bg-card pr-11 pl-11 text-ink placeholder:text-ink-muted [&::-webkit-search-cancel-button]:appearance-none"
            />
            {search !== '' && (
                <button
                    type="button"
                    aria-label="Clear search"
                    className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-full text-ink-muted hover:text-ink"
                    onClick={() => setSearch('')}
                >
                    <Icon name="x" className="size-4" />
                </button>
            )}
        </div>
    );

    return (
        <StorefrontLayout band={searchField}>
            <Head title="Shop" />

            {!hasFilters && page === 1 && (
                <div className="mb-6">
                    <StoreHero
                        productCount={total}
                        categories={categories}
                        onPickCategory={(categoryId) => visit({ category: categoryId })}
                    />
                </div>
            )}

            <h1 id="products" className="scroll-mt-32 text-2xl font-extrabold">
                Shop
            </h1>

            {categories.length > 0 && (
                <nav aria-label="Categories" className="-mx-4 mt-3 overflow-x-auto px-4 [scrollbar-width:none]">
                    <ul className="flex gap-2">
                        <li>
                            <button
                                type="button"
                                className={chipClass(filters.category === null)}
                                aria-pressed={filters.category === null}
                                onClick={() => visit({ category: null })}
                            >
                                All
                            </button>
                        </li>
                        {categories.map((category) => (
                            <li key={category.id}>
                                <button
                                    type="button"
                                    className={chipClass(filters.category === category.id)}
                                    aria-pressed={filters.category === category.id}
                                    onClick={() => visit({ category: category.id })}
                                >
                                    {category.name}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="text-ink-muted" role="status">
                    {formatCount(total, 'product')}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        className={chipClass(filters.inStock)}
                        aria-pressed={filters.inStock}
                        onClick={() => visit({ inStock: !filters.inStock })}
                    >
                        In stock
                    </button>

                    <label className="flex min-h-11 items-center gap-2 rounded-full bg-card pl-4">
                        <span className="text-ink-muted">Sort</span>
                        <select
                            value={filters.sort}
                            onChange={(event) => visit({ sort: event.target.value })}
                            className="min-h-11 rounded-full bg-transparent pr-3 font-medium"
                        >
                            {sortOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </div>

            {hasFailed && (
                <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card p-4">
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
                <div className="mx-auto mt-16 max-w-sm text-center">
                    {hasFilters ? (
                        <>
                            <h2 className="text-xl font-semibold">
                                {filters.q !== '' ? `No results for “${filters.q}”` : 'No products match'}
                            </h2>
                            <p className="mt-1 text-ink-muted">
                                {filters.q !== ''
                                    ? 'Check the spelling or try another category.'
                                    : 'Try another category or show out-of-stock products.'}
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
                            <h2 className="text-xl font-semibold">No products yet</h2>
                            <p className="mt-1 text-ink-muted">Check back soon.</p>
                        </>
                    )}
                </div>
            )}

            {hasMore && (
                <div className="mt-6 flex justify-center">
                    <button
                        type="button"
                        className="min-h-11 rounded-full border-2 border-accent bg-card px-6 font-bold text-ink hover:bg-accent-tint disabled:opacity-60"
                        disabled={isLoading}
                        onClick={() => visit({ page: page + 1 })}
                    >
                        Show More
                    </button>
                </div>
            )}
        </StorefrontLayout>
    );
}
