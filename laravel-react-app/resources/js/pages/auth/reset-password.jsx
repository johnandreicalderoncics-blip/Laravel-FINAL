import { Head, useForm } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';

export default function ResetPassword({ token, email }) {
    const form = useForm({ token, email: email || '', password: '', password_confirmation: '' });

    function submit(event) {
        event.preventDefault();
        form.post('/reset-password', { onFinish: () => form.reset('password', 'password_confirmation') });
    }

    return (
        <StorefrontLayout>
            <Head title="Reset Password" />
            <form onSubmit={submit} className="mx-auto mt-6 flex max-w-sm flex-col gap-4 rounded-xl bg-card p-6" noValidate>
                <h1 className="text-2xl font-extrabold">Reset Password</h1>
                {['email', 'password', 'password_confirmation'].map((field) => (
                    <label key={field} className="flex flex-col gap-1">
                        <span className="font-medium">{field === 'password_confirmation' ? 'Confirm Password' : field.charAt(0).toUpperCase() + field.slice(1)}</span>
                        <input type={field.includes('password') ? 'password' : 'email'} autoComplete={field.includes('password') ? 'new-password' : 'email'} value={form.data[field]} onChange={(event) => form.setData(field, event.target.value)} className="min-h-11 w-full rounded-xl bg-surface px-4" />
                        {form.errors[field] && <span role="alert" className="text-sm text-danger">{form.errors[field]}</span>}
                    </label>
                ))}
                <button type="submit" disabled={form.processing} className="min-h-12 rounded-full bg-accent px-6 text-lg font-bold text-on-accent disabled:opacity-60">Reset Password</button>
            </form>
        </StorefrontLayout>
    );
}
