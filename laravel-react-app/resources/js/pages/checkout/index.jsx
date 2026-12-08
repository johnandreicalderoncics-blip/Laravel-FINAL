import { Head, useForm } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';

export default function CheckoutIndex({ profile, paymentMethods, subtotal, grandTotal }) {
    const form = useForm({
        shipping_address: profile.address || '',
        contact_number: profile.phone_number || '',
        payment_method: 'cash_on_delivery',
    });
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-4';

    function submit(event) {
        event.preventDefault();
        form.post('/checkout');
    }

    return (
        <StorefrontLayout>
            <Head title="Checkout" />
            <form onSubmit={submit} className="mx-auto max-w-xl space-y-5" noValidate>
                <h1 className="text-3xl font-extrabold">Checkout</h1>
                <div className="flex flex-col gap-4 rounded-xl bg-card p-5">
                    <label className="flex flex-col gap-1">
                        <span className="font-medium">Shipping Address</span>
                        <textarea value={form.data.shipping_address} onChange={(event) => form.setData('shipping_address', event.target.value)} className="min-h-24 rounded-xl bg-surface px-4 py-3" />
                        {form.errors.shipping_address && <span className="text-sm text-danger">{form.errors.shipping_address}</span>}
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="font-medium">Contact Number</span>
                        <input value={form.data.contact_number} onChange={(event) => form.setData('contact_number', event.target.value)} className={inputClass} />
                        {form.errors.contact_number && <span className="text-sm text-danger">{form.errors.contact_number}</span>}
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="font-medium">Payment Method</span>
                        <select value={form.data.payment_method} onChange={(event) => form.setData('payment_method', event.target.value)} className={inputClass}>
                            {paymentMethods.map((method) => (
                                <option key={method} value={method}>
                                    {method === 'cash_on_delivery' ? 'Cash on Delivery' : method.replace('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}
                                </option>
                            ))}
                        </select>
                        {form.errors.payment_method && <span className="text-sm text-danger">{form.errors.payment_method}</span>}
                    </label>
                    {form.errors.quantity && <p role="alert" className="text-danger">{form.errors.quantity}</p>}
                    {form.errors.cart && <p role="alert" className="text-danger">{form.errors.cart}</p>}
                </div>

                <div className="rounded-xl bg-card p-5">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="font-bold tabular-nums">₱{Number(subtotal).toFixed(2)}</span>
                    </div>
                    <div className="mt-3 flex justify-between border-t border-line pt-3">
                        <span className="text-lg font-bold">Grand Total</span>
                        <span className="text-2xl font-black text-accent-ink tabular-nums">₱{Number(grandTotal).toFixed(2)}</span>
                    </div>
                </div>

                <button type="submit" disabled={form.processing} className="min-h-12 w-full rounded-full bg-accent px-8 text-lg font-bold text-on-accent disabled:opacity-60">
                    Place Order
                </button>
            </form>
        </StorefrontLayout>
    );
}
