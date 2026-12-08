import { Head, useForm } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { routes } from '../../lib/routes';

export default function ForgotPassword() {
    const form = useForm({ email: '' });

    function submit(event) {
        event.preventDefault();
        form.post(routes.forgotPassword());
    }

    return (
        <StorefrontLayout>
            <Head title="Forgot Password" />
            <form onSubmit={submit} className="mx-auto mt-6 flex max-w-sm flex-col gap-4 rounded-xl bg-card p-6" noValidate>
                <h1 className="text-2xl font-extrabold">Forgot Password</h1>
                <label className="flex flex-col gap-1">
                    <span className="font-medium">Email</span>
                    <input type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} className="min-h-11 w-full rounded-xl bg-surface px-4" />
                    {form.errors.email && <span role="alert" className="text-sm text-danger">{form.errors.email}</span>}
                </label>
                <button type="submit" disabled={form.processing} className="min-h-12 rounded-full bg-accent px-6 text-lg font-bold text-on-accent disabled:opacity-60">Send Reset Link</button>
            </form>
        </StorefrontLayout>
    );
}
