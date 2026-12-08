import { Head, Link, router, usePage } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { formatPrice } from '../../lib/format';
import { routes } from '../../lib/routes';

export default function OrdersIndex({ orders, statuses, filters, isStaff }) {
    const { flash } = usePage().props;

    function filter(next) {
        router.get(routes.orders(), next, { preserveState: true, replace: true });
    }

    return (
        <StorefrontLayout>
            <Head title="Orders" />
            <div className="space-y-5">
                {flash?.status && <p className="rounded-xl bg-card p-3 font-semibold">{flash.status}</p>}
                <h1 className="text-3xl font-extrabold">{isStaff ? 'All Orders' : 'My Orders'}</h1>

                <div className="grid gap-3 rounded-xl bg-card p-4 md:grid-cols-2">
                    {isStaff && (
                        <input
                            defaultValue={filters.search}
                            placeholder="Search customer or order number"
                            onChange={(event) => filter({ ...filters, search: event.target.value })}
                            className="min-h-11 rounded-xl bg-surface px-3"
                        />
                    )}
                    <select
                        value={filters.status}
                        onChange={(event) => filter({ ...filters, status: event.target.value })}
                        className="min-h-11 rounded-xl bg-surface px-3"
                    >
                        <option value="">All statuses</option>
                        {statuses.map((status) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-3">
                    {orders.data.map((order) => (
                        <Link
                            key={order.id}
                            href={routes.order(order.id)}
                            className="grid gap-3 rounded-xl bg-card p-4 hover:brightness-95 md:grid-cols-[1fr_140px_140px_120px]"
                        >
                            <div>
                                <p className="font-bold">Order #{order.id}</p>
                                {order.customer && <p className="text-sm text-ink-muted">{order.customer.name} · {order.customer.email}</p>}
                                <p className="text-sm text-ink-muted">{order.date} · {order.itemCount} items</p>
                            </div>
                            <span className="font-semibold capitalize">{order.status}</span>
                            <span className="text-sm text-ink-muted capitalize">{order.paymentMethod.replace('_', ' ')}</span>
                            <span className="font-black text-accent-ink tabular-nums md:text-right">{formatPrice(order.total.toFixed(2))}</span>
                        </Link>
                    ))}
                    {orders.data.length === 0 && (
                        <p className="rounded-xl bg-card py-10 text-center text-ink-muted">No orders found.</p>
                    )}
                </div>

                {orders.links && (
                    <div className="flex flex-wrap gap-2">
                        {orders.links.map((link, index) => (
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
