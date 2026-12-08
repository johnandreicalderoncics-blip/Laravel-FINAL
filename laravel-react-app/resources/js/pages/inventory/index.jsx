import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { routes } from '../../lib/routes';

export default function InventoryIndex({ products, filters, lowStockCount, mismatchCount }) {
    const { flash } = usePage().props;
    const [quantities, setQuantities] = useState({});
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-3';

    function filter(next) {
        router.get(routes.inventory(), next, { preserveState: true, replace: true });
    }

    function restock(product) {
        const quantity = quantities[product.id];
        if (quantity === undefined || quantity === '') return;

        router.patch(`/inventory/${product.id}`, { quantity_in_stock: Number(quantity) });
    }

    return (
        <StorefrontLayout>
            <Head title="Inventory" />
            <div className="space-y-5">
                {flash?.status && <p className="rounded-xl bg-card p-3 font-semibold">{flash.status}</p>}
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-extrabold">Inventory</h1>
                        <p className="mt-1 text-ink-muted">{lowStockCount} low stock · {mismatchCount} mismatches</p>
                    </div>
                </div>

                <div className="grid gap-3 rounded-xl bg-card p-4 md:grid-cols-[1fr_auto_auto]">
                    <input
                        defaultValue={filters.search}
                        placeholder="Search products"
                        onChange={(event) => filter({ ...filters, search: event.target.value })}
                        className={inputClass}
                    />
                    <label className="flex min-h-11 items-center gap-2 px-2">
                        <input
                            type="checkbox"
                            checked={filters.lowStock}
                            onChange={(event) => filter({ ...filters, low_stock: event.target.checked ? 1 : 0 })}
                            className="size-5 accent-(--accent-ink)"
                        />
                        Low stock
                    </label>
                    <label className="flex min-h-11 items-center gap-2 px-2">
                        <input
                            type="checkbox"
                            checked={filters.mismatch}
                            onChange={(event) => filter({ ...filters, mismatch: event.target.checked ? 1 : 0 })}
                            className="size-5 accent-(--accent-ink)"
                        />
                        Mismatches
                    </label>
                </div>

                <div className="space-y-3">
                    {products.data.map((product) => (
                        <div key={product.id} className="grid gap-3 rounded-xl bg-card p-4 md:grid-cols-[1fr_120px_120px_190px] md:items-center">
                            <div>
                                <p className="font-bold">{product.name}</p>
                                <p className="text-sm text-ink-muted">
                                    Reorder level: {product.reorderLevel}
                                    {product.status === 'inactive' ? ' · Archived' : ''}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-ink-muted uppercase">Available</p>
                                <p className={`text-xl font-black tabular-nums ${product.lowStock ? 'text-danger' : ''}`}>{product.availableQuantity}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-ink-muted uppercase">Inventory</p>
                                <p className="text-xl font-black tabular-nums">{product.inventoryQuantity ?? product.availableQuantity}</p>
                                {product.mismatch && <p className="text-xs font-bold text-danger">Mismatch</p>}
                            </div>
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    restock(product);
                                }}
                                className="flex gap-2"
                            >
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="Set quantity"
                                    value={quantities[product.id] ?? ''}
                                    onChange={(event) => setQuantities((current) => ({
                                        ...current,
                                        [product.id]: event.target.value,
                                    }))}
                                    className={inputClass}
                                />
                                <button type="submit" className="min-h-11 rounded-full bg-accent px-4 font-bold text-on-accent">Update</button>
                            </form>
                        </div>
                    ))}
                    {products.data.length === 0 && (
                        <p className="rounded-xl bg-card py-10 text-center text-ink-muted">No inventory records found.</p>
                    )}
                </div>

                {products.links && (
                    <div className="flex flex-wrap gap-2">
                        {products.links.map((link, index) => (
                            <button
                                key={`${link.label}-${index}`}
                                type="button"
                                disabled={!link.url}
                                onClick={() => link.url && router.get(link.url)}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className="min-h-10 rounded-full border border-line px-3 disabled:opacity-40"
                            />
                        ))}
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
