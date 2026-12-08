import { Head, useForm, Link } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { routes } from '../../lib/routes';

export default function Register() {
    const form = useForm({ name: '', email: '', password: '', password_confirmation: '' });
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-4';

    function submit(event) {
        event.preventDefault();
        form.post(routes.register(), { onFinish: () => form.reset('password', 'password_confirmation') });
    }

    return (
        <StorefrontLayout>
            <Head title="Create Account" />
            <form onSubmit={submit} className="mx-auto mt-6 flex max-w-sm flex-col gap-4 rounded-xl bg-card p-6" noValidate>
                <h1 className="text-2xl font-extrabold">Create Account</h1>
                {['name', 'email', 'password', 'password_confirmation'].map((field) => (
                    <label key={field} className="flex flex-col gap-1">
                        <span className="font-medium">
                            {field === 'password_confirmation' ? 'Confirm Password' : field.charAt(0).toUpperCase() + field.slice(1)}
                        </span>
                        <input
                            type={field.includes('password') ? 'password' : field === 'email' ? 'email' : 'text'}
                            autoComplete={field === 'email' ? 'email' : field.includes('password') ? 'new-password' : 'name'}
                            value={form.data[field]}
                            onChange={(event) => form.setData(field, event.target.value)}
                            aria-invalid={Boolean(form.errors[field])}
                            className={inputClass}
                        />
                        {form.errors[field] && <span role="alert" className="text-sm text-danger">{form.errors[field]}</span>}
                    </label>
                ))}
                <button type="submit" disabled={form.processing} className="min-h-12 rounded-full bg-accent px-6 text-lg font-bold text-on-accent disabled:opacity-60">
                    Create Account
                </button>
                <Link href={routes.login()} className="text-center text-sm font-semibold underline">Already have an account? Log in</Link>
            </form>
        </StorefrontLayout>
    );
}
