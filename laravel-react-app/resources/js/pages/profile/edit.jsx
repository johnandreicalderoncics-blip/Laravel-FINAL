import { Head, useForm, usePage } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { routes } from '../../lib/routes';

export default function ProfileEdit({ profile }) {
    const { flash } = usePage().props;
    const profileForm = useForm({
        name: profile.name || '',
        phone_number: profile.phone_number || '',
        address: profile.address || '',
    });
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-4';

    return (
        <StorefrontLayout>
            <Head title="Profile" />
            <div className="mx-auto max-w-xl space-y-6">
                {flash?.status && <p className="rounded-xl bg-card p-3 text-sm font-semibold">{flash.status}</p>}

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        profileForm.patch(routes.profile());
                    }}
                    className="flex flex-col gap-4 rounded-xl bg-card p-6"
                >
                    <h1 className="text-2xl font-extrabold">Profile</h1>
                    <label className="flex flex-col gap-1">
                        <span className="font-medium">Name</span>
                        <input value={profileForm.data.name} onChange={(event) => profileForm.setData('name', event.target.value)} className={inputClass} />
                        {profileForm.errors.name && <span className="text-sm text-danger">{profileForm.errors.name}</span>}
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="font-medium">Phone Number</span>
                        <input value={profileForm.data.phone_number} onChange={(event) => profileForm.setData('phone_number', event.target.value)} className={inputClass} />
                        {profileForm.errors.phone_number && <span className="text-sm text-danger">{profileForm.errors.phone_number}</span>}
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="font-medium">Address</span>
                        <textarea value={profileForm.data.address} onChange={(event) => profileForm.setData('address', event.target.value)} className="min-h-24 w-full rounded-xl bg-surface px-4 py-3" />
                        {profileForm.errors.address && <span className="text-sm text-danger">{profileForm.errors.address}</span>}
                    </label>
                    <button type="submit" disabled={profileForm.processing} className="min-h-12 rounded-full bg-accent px-6 font-bold text-on-accent disabled:opacity-60">Save Profile</button>
                </form>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        passwordForm.patch(routes.profilePassword(), {
                            onSuccess: () => passwordForm.reset(),
                        });
                    }}
                    className="flex flex-col gap-4 rounded-xl bg-card p-6"
                >
                    <h2 className="text-xl font-extrabold">Change Password</h2>
                    {[
                        ['current_password', 'Current Password'],
                        ['password', 'New Password'],
                        ['password_confirmation', 'Confirm New Password'],
                    ].map(([field, label]) => (
                        <label key={field} className="flex flex-col gap-1">
                            <span className="font-medium">{label}</span>
                            <input type="password" value={passwordForm.data[field]} onChange={(event) => passwordForm.setData(field, event.target.value)} className={inputClass} />
                            {passwordForm.errors[field] && <span className="text-sm text-danger">{passwordForm.errors[field]}</span>}
                        </label>
                    ))}
                    <button type="submit" disabled={passwordForm.processing} className="min-h-12 rounded-full bg-ink px-6 font-bold text-page disabled:opacity-60">Change Password</button>
                </form>
            </div>
        </StorefrontLayout>
    );
}
