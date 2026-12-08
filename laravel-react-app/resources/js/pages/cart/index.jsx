import { Head, Link, router, usePage } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { formatPrice } from '../../lib/format';
import { routes } from '../../lib/routes';

export default function CartIndex({ items, subtotal }) {
    const { flash } = usePage().props;

    function updateQuantity(productId, quantity) {
        if (quantity <= 0) {
            router.delete(`/cart/items/${productId}`);
        } else {
            router.patch(`/cart/items/${productId}`, { quantity });
        }
    }

    return (
        <StorefrontLayout>
            <Head title="Shopping Cart" />
            <div className="mx-auto max-w-3xl space-y-5">
                {flash?.status && <p className="rounded-xl bg-card p-3 font-semibold">{flash.status}</p>}
                <h1 className="text-3xl font-extrabold">Shopping Cart</h1>

                {items.length === 0 ? (
                    <div className="rounded-xl bg-card p-8 text-center">
                        <p className="mb-4 text-lg">Your cart is empty.</p>
                        <Link href={routes.shop()} className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-bold text-on-accent">Browse Products</Link>
                    </div>
                ) : (
                    <>
                        <div className="space-y-3">
                            {items.map((item) => (
                                <div key={item.cartItemId} className="grid gap-3 rounded-xl bg-card p-4 md:grid-cols-[1fr_140px_120px] md:items-center">
                                    <div>
                                        <p className="font-bold">{item.name}</p>
                                        <p className="text-sm text-ink-muted">{formatPrice(item.price.toFixed(2))}</p>
                                        {item.quantity > item.availableQuantity && (
                                            <p className="mt-1 text-sm text-danger">Only {item.availableQuantity} now available.</p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="size-10 rounded-full bg-surface font-bold">−</button>
                                        <span className="min-w-10 text-center font-bold tabular-nums">{item.quantity}</span>
                                        <button type="button" onClick={() => updateQuantity(item.productId, item.quantity + 1)} disabled={item.quantity >= item.availableQuantity} className="size-10 rounded-full bg-surface font-bold disabled:opacity-50">+</button>
                                    </div>
                                    <div className="flex items-center justify-between md:flex-col md:items-end">
                                        <p className="font-black text-accent-ink tabular-nums">{formatPrice(item.subtotal.toFixed(2))}</p>
                                        <button type="button" onClick={() => updateQuantity(item.productId, 0)} className="text-sm font-bold text-danger">Remove</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center justify-between rounded-xl bg-card p-5">
                            <span className="text-lg font-bold">Subtotal</span>
                            <span className="text-2xl font-black text-accent-ink tabular-nums">{formatPrice(subtotal.toFixed(2))}</span>
                        </div>

                        <div className="flex justify-end">
                            <Link href={routes.checkout()} className="inline-flex min-h-12 items-center rounded-full bg-accent px-8 text-lg font-bold text-on-accent">Proceed to Checkout</Link>
                        </div>
                    </>
                )}
            </div>
        </StorefrontLayout>
    );
}
