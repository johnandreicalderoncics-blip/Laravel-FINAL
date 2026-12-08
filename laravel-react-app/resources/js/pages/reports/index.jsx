import { Head, Link, router, usePage } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { formatPrice } from '../../lib/format';
import { routes } from '../../lib/routes';

export default function ReportsIndex({ completedOrders, sales, filters }) {
    const { flash } = usePage().props;
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-3';

    function filter(next) {
        router.get(routes.reports(), next, { preserveState: true, replace: true });
    }

    return (
        <StorefrontLayout>
            <Head title="Sales Reports" />
            <div className="space-y-5">
                {flash?.status && <p className="rounded-xl bg-card p-3 font-semibold">{flash.status}</p>}
                <h1 className="text-3xl font-extrabold">Sales Reports</h1>

                <div className="grid gap-3 rounded-xl bg-card p-4 md:grid-cols-3">
                    <label className="flex flex-col gap-1">
                        <span className="text-sm font-bold text-ink-muted">From</span>
                        <input type="date" value={filters.from || ''} onChange={(event) => filter({ ...filters, from: event.target.value })} className={inputClass} />
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="text-sm font-bold text-ink-muted">To</span>
                        <input type="date" value={filters.to || ''} onChange={(event) => filter({ ...filters, to: event.target.value })} className={inputClass} />
                    </label>
                    <button type="button" onClick={() => filter({})} className="min-h-11 self-end rounded-full border border-line px-4 font-bold">Clear Dates</button>
                </div>
                <a
                    href={`/reports/export${filters.from || filters.to ? `?${new URLSearchParams({ ...(filters.from ? { from: filters.from } : {}), ...(filters.to ? { to: filters.to } : {}) }).toString()}` : ''}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-line px-5 font-bold"
                >
                    Export CSV
                </a>

                <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-xl bg-card p-5">
                        <p className="text-sm font-bold text-ink-muted uppercase">Period Sales</p>
                        <p className="mt-1 text-2xl font-black text-accent-ink tabular-nums">{formatPrice(sales.periodTotal.toFixed(2))}</p>
                    </div>
                    <div className="rounded-xl bg-card p-5">
                        <p className="text-sm font-bold text-ink-muted uppercase">All-Time Sales</p>
                        <p className="mt-1 text-2xl font-black tabular-nums">{formatPrice(sales.allTimeTotal.toFixed(2))}</p>
                    </div>
                    <div className="rounded-xl bg-card p-5">
                        <p className="text-sm font-bold text-ink-muted uppercase">Completed Orders</p>
                        <p className="mt-1 text-2xl font-black tabular-nums">{sales.statusCounts.completed || 0}</p>
                    </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    <div className="rounded-xl bg-card p-5">
                        <h2 className="mb-3 text-xl font-extrabold">Last 7 Days</h2>
                        <div className="space-y-2">
                            {sales.daily.map((day) => (
                                <div key={day.date} className="flex items-center justify-between rounded-xl bg-surface p-3">
                                    <div>
                                        <p className="font-bold">{day.date}</p>
                                        <p className="text-sm text-ink-muted">{day.ordersCount} orders</p>
                                    </div>
                                    <p className="font-black tabular-nums">{formatPrice(day.sales.toFixed(2))}</p>
                                </div>
                            ))}
                            {sales.daily.length === 0 && <p className="py-6 text-center text-ink-muted">No completed sales in this period.</p>}
                        </div>
                    </div>

                    <div className="rounded-xl bg-card p-5">
                        <h2 className="mb-3 text-xl font-extrabold">Best-Selling Products</h2>
                        <div className="space-y-2">
                            {sales.bestSellers.map((product, index) => (
                                <div key={product.id} className="grid grid-cols-[30px_1fr_auto] items-center gap-2 rounded-xl bg-surface p-3">
                                    <span className="font-black text-ink-muted">{index + 1}</span>
                                    <div>
                                        <p className="font-bold">{product.name}</p>
                                        <p className="text-sm text-ink-muted">{product.unitsSold} units</p>
                                    </div>
                                    <p className="font-black tabular-nums">{formatPrice(product.revenue.toFixed(2))}</p>
                                </div>
                            ))}
                            {sales.bestSellers.length === 0 && <p className="py-6 text-center text-ink-muted">No completed sales yet.</p>}
                        </div>
                    </div>
                </div>

                <div className="rounded-xl bg-card p-5">
                    <h2 className="mb-3 text-xl font-extrabold">Completed Sales</h2>
                    <div className="space-y-3">
                        {completedOrders.data.map((order) => (
                            <Link
                                key={order.id}
                                href={routes.order(order.id)}
                                className="grid gap-2 rounded-xl bg-surface p-3 md:grid-cols-[1fr_120px_140px_120px] md:items-center"
                            >
                                <div>
                                    <p className="font-bold">Order #{order.id}</p>
                                    <p className="text-sm text-ink-muted">{order.customer}</p>
                                </div>
                                <span className="text-sm">{order.date}</span>
                                <span className="text-sm">{order.itemCount} items</span>
                                <span className="font-black tabular-nums md:text-right">{formatPrice(order.total.toFixed(2))}</span>
                            </Link>
                        ))}
                        {completedOrders.data.length === 0 && <p className="py-6 text-center text-ink-muted">No completed sales found.</p>}
                    </div>

                    {completedOrders.links && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {completedOrders.links.map((link, index) => (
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
            </div>
        </StorefrontLayout>
    );
}
