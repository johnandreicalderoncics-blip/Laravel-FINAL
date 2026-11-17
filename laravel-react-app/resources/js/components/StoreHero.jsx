import Icon from './Icon';

const perks = [
    { icon: 'shopping-cart', label: 'Add to cart in one tap' },
    { icon: 'search', label: 'Search every product' },
    { icon: 'plus', label: 'New items added often' },
];

/**
 * The landing banner at the top of the Shop: an orange promo panel with a
 * headline, a button that jumps to the product grid, and quick category
 * tiles. Modeled on 21st.dev's commerce hero / promo section patterns, but
 * rebuilt with the storefront's own color tokens and no animation library.
 *
 * `onPickCategory(id)` filters the grid, the same as the category chips.
 */
export default function StoreHero({ productCount, categories, onPickCategory }) {
    return (
        <section aria-labelledby="hero-title" className="overflow-hidden rounded-2xl bg-card">
            <div className="relative overflow-hidden bg-accent px-5 py-8 text-on-accent sm:px-8 sm:py-10">
                {/* Soft decorative circles, purely visual. */}
                <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-white/20" />
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 right-32 size-40 rounded-full bg-black/5" />

                <div className="relative max-w-xl">
                    <p className="inline-flex rounded-full bg-on-accent px-3 py-1 text-sm font-bold text-accent">
                        {productCount} items ready to order
                    </p>
                    <h2 id="hero-title" className="mt-3 text-3xl leading-tight font-black tracking-tight sm:text-4xl">
                        Everything you need, ordered in minutes.
                    </h2>
                    <p className="mt-2 text-base font-medium sm:text-lg">
                        Browse by category, add items to your cart, and check stock before you order.
                    </p>
                    <a
                        href="#products"
                        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-on-accent px-6 font-bold text-accent hover:brightness-110"
                    >
                        <Icon name="shopping-cart" />
                        Start Browsing
                    </a>
                </div>
            </div>

            <ul className="grid grid-cols-1 gap-px bg-line sm:grid-cols-3">
                {perks.map((perk) => (
                    <li key={perk.label} className="flex items-center gap-2 bg-card px-5 py-3 text-sm font-semibold">
                        <span className="flex size-8 items-center justify-center rounded-full bg-accent-tint text-accent-ink">
                            <Icon name={perk.icon} className="size-4" />
                        </span>
                        {perk.label}
                    </li>
                ))}
            </ul>

            {categories.length > 0 && (
                <div className="border-t border-line px-5 py-4">
                    <h3 className="text-sm font-bold text-ink-muted">Popular categories</h3>
                    <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {categories.slice(0, 4).map((category) => (
                            <li key={category.id}>
                                <button
                                    type="button"
                                    onClick={() => onPickCategory(category.id)}
                                    className="flex min-h-14 w-full items-center justify-between rounded-xl bg-surface px-4 text-left font-bold hover:bg-accent-tint"
                                >
                                    {category.name}
                                    <Icon name="chevron-left" className="size-4 rotate-180 text-accent-ink" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
}
