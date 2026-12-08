import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { formatPrice } from '../../lib/format';
import { routes } from '../../lib/routes';

export default function OrderShow({ order, isStaff }) {
    const { flash } = usePage().props;
    const form = useForm({ status: order.status });

    function updateStatus(event) {
        event.preventDefault();
        router.patch(`/orders/${order.id}/status`, form.data);
    }

    function cancelOrder() {
        if (window.confirm(`Cancel order #${order.id}?`)) {
            router.post(`/orders/${order.id}/cancel`);
        }
    }

    return (
        <StorefrontLayout>
            <Head title={`Order #${order.id}`} />
            <div className="mx-auto max-w-3xl space-y-5">
                {flash?.status && <p className="rounded-xl bg-card p-3 font-semibold">{flash.status}</p>}
                <Link href={routes.orders()} className="inline-flex min-h-11 items-center font-semibold text-accent-ink">← Orders</Link>

                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-extrabold">Order #{order.id}</h1>
                        <p className="text-ink-muted">{order.date}</p>
                    </div>
                    <span className="rounded-full bg-card px-4 py-2 font-bold capitalize">{order.status}</span>
                </div>

                {order.customer && (
                    <div className="rounded-xl bg-card p-4">
                        <p className="text-sm font-bold text-ink-muted uppercase">Customer</p>
                        <p className="font-bold">{order.customer.name}</p>
                        <p className="text-sm text-ink-muted">{order.customer.email}</p>
                    </div>
                )}

                {isStaff && order.status !== 'completed' && order.status !== 'cancelled' && (
                    <form onSubmit={updateStatus} className="flex flex-wrap items-end gap-3 rounded-xl bg-card p-4">
                        <label className="flex min-w-56 flex-1 flex-col gap-1">
                            <span className="font-medium">Order Status</span>
                            <select
                                value={form.data.status}
                                onChange={(event) => form.setData('status', event.target.value)}
                                className="min-h-11 rounded-xl bg-surface px-3"
                            >
                                {order.status === 'pending' ? (
                                    <>
                                        <option value="pending">Pending</option>
                                        <option value="processing">Processing</option>
                                        <option value="cancelled">Cancelled</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="processing">Processing</option>
                                        <option value="completed">Completed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </>
                                )}
                            </select>
                            {form.errors.status && <span className="text-sm text-danger">{form.errors.status}</span>}
                        </label>
                        <button type="submit" className="min-h-11 rounded-full bg-accent px-5 font-bold text-on-accent">Update Status</button>
                    </form>
                )}

                <div className="space-y-3 rounded-xl bg-card p-4">
                    {order.items.map((item, index) => (
                        <div key={`${item.name}-${index}`} className="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-b-0 last:pb-0">
                            <div>
                                <p className="font-bold">{item.name}</p>
                                <p className="text-sm text-ink-muted">{item.quantity} × {formatPrice(item.price.toFixed(2))}</p>
                            </div>
                            <p className="font-black tabular-nums">{formatPrice(item.subtotal.toFixed(2))}</p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-4 rounded-xl bg-card p-4 md:grid-cols-2">
                    <div>
                        <p className="text-sm font-bold text-ink-muted uppercase">Shipping Address</p>
                        <p>{order.shippingAddress}</p>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-ink-muted uppercase">Contact</p>
                        <p>{order.contactNumber}</p>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-ink-muted uppercase">Payment</p>
                        <p className="capitalize">{order.paymentMethod.replace('_', ' ')}</p>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-ink-muted uppercase">Total</p>
                        <p className="text-xl font-black text-accent-ink tabular-nums">{formatPrice(order.total.toFixed(2))}</p>
                    </div>
                </div>

                {!isStaff && order.status === 'pending' && (
                    <button type="button" onClick={cancelOrder} className="min-h-12 w-full rounded-full border border-danger font-bold text-danger">
                        Cancel Order
                    </button>
                )}
            </div>
        </StorefrontLayout>
    );
}
