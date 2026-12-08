import { Head, Link, useForm } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { routes } from '../../lib/routes';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: false });
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-4';

    function submit(event) {
        event.preventDefault();
        form.post(routes.login(), { onFinish: () => form.reset('password') });
    }

    return (
        <StorefrontLayout>
            <Head title="Log In" />

            <form onSubmit={submit} className="mx-auto mt-6 flex max-w-sm flex-col gap-4 rounded-xl bg-card p-6" noValidate>
                <h1 className="text-2xl font-extrabold">Log In</h1>

                <label className="flex flex-col gap-1">
                    <span className="font-medium">Email</span>
                    <input
                        type="email"
                        autoComplete="email"
                        value={form.data.email}
                        onChange={(event) => form.setData('email', event.target.value)}
                        aria-invalid={Boolean(form.errors.email)}
                        aria-describedby={form.errors.email ? 'email-error' : undefined}
                        className={inputClass}
                    />
                    {form.errors.email && (
                        <span id="email-error" role="alert" className="text-sm text-danger">
                            {form.errors.email}
                        </span>
                    )}
                </label>

                <label className="flex flex-col gap-1">
                    <span className="font-medium">Password</span>
                    <input
                        type="password"
                        autoComplete="current-password"
                        value={form.data.password}
                        onChange={(event) => form.setData('password', event.target.value)}
                        aria-invalid={Boolean(form.errors.password)}
                        aria-describedby={form.errors.password ? 'password-error' : undefined}
                        className={inputClass}
                    />
                    {form.errors.password && (
                        <span id="password-error" role="alert" className="text-sm text-danger">
                            {form.errors.password}
                        </span>
                    )}
                </label>

                <label className="flex min-h-11 items-center gap-3">
                    <input
                        type="checkbox"
                        checked={form.data.remember}
                        onChange={(event) => form.setData('remember', event.target.checked)}
                        className="size-5 accent-(--accent-ink)"
                    />
                    <span>Keep me logged in</span>
                </label>

                <button
                    type="submit"
                    className="min-h-12 rounded-full bg-accent px-6 text-lg font-bold text-on-accent hover:brightness-95 disabled:opacity-60"
                    disabled={form.processing}
                >
                    Log In
                </button>
                <div className="flex justify-between gap-4 text-sm font-semibold">
                    <Link href={routes.register()} className="underline">Create account</Link>
                    <Link href={routes.forgotPassword()} className="underline">Forgot password?</Link>
                </div>
            </form>
        </StorefrontLayout>
    );
}
