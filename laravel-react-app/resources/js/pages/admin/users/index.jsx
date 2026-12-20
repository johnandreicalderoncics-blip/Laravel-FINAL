import { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import StorefrontLayout from '../../../layouts/StorefrontLayout';
import { routes } from '../../../lib/routes';

export default function AdminUsers({ users, filters }) {
    const { errors, flash } = usePage().props;
    const [editingUser, setEditingUser] = useState(null);
    const createForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'employee',
        status: 'active',
        phone_number: '',
        address: '',
    });
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-3';
    const editForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'customer',
        status: 'active',
        phone_number: '',
        address: '',
    });

    function beginEdit(user) {
        setEditingUser(user);
        editForm.setData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
            status: user.status,
            phone_number: user.phone_number || '',
            address: user.address || '',
        });
    }

    function search(next) {
        router.get(routes.adminUsers(), next, { preserveState: true, replace: true });
    }

    return (
        <StorefrontLayout>
            <Head title="User Management" />
            <div className="space-y-6">
                {flash?.status && <p className="rounded-xl bg-card p-3 font-semibold">{flash.status}</p>}
                {errors?.user && <p role="alert" className="rounded-xl bg-card p-3 font-semibold text-danger">{errors.user}</p>}

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        createForm.post(routes.adminUsers(), { onSuccess: () => createForm.reset() });
                    }}
                    className="grid gap-3 rounded-xl bg-card p-5 md:grid-cols-2"
                >
                    <h1 className="text-2xl font-extrabold md:col-span-2">User Management</h1>
                    {[
                        ['name', 'Name', 'text'],
                        ['email', 'Email', 'email'],
                        ['password', 'Password', 'password'],
                        ['phone_number', 'Phone Number', 'text'],
                        ['address', 'Address', 'text'],
                    ].map(([field, label, type]) => (
                        <label key={field} className="flex flex-col gap-1">
                            <span className="font-medium">{label}</span>
                            <input type={type} value={createForm.data[field]} onChange={(event) => createForm.setData(field, event.target.value)} className={inputClass} />
                            {createForm.errors[field] && <span className="text-sm text-danger">{createForm.errors[field]}</span>}
                        </label>
                    ))}
                    <label className="flex flex-col gap-1">
                        <span className="font-medium">Role</span>
                        <select value={createForm.data.role} onChange={(event) => createForm.setData('role', event.target.value)} className={inputClass}>
                            <option value="employee">Employee</option>
                            <option value="customer">Customer</option>
                            <option value="admin">Admin</option>
                        </select>
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="font-medium">Status</span>
                        <select value={createForm.data.status} onChange={(event) => createForm.setData('status', event.target.value)} className={inputClass}>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                    <button type="submit" disabled={createForm.processing} className="min-h-12 rounded-full bg-accent px-5 font-bold text-on-accent md:col-span-2">Create User</button>
                </form>

                <div className="rounded-xl bg-card p-5">
                    <div className="mb-4 grid gap-3 md:grid-cols-3">
                        <input
                            defaultValue={filters.search}
                            placeholder="Search name or email"
                            onChange={(event) => search({ ...filters, search: event.target.value })}
                            className={inputClass}
                        />
                        <select defaultValue={filters.role} onChange={(event) => search({ ...filters, role: event.target.value })} className={inputClass}>
                            <option value="">All roles</option>
                            <option value="admin">Admin</option>
                            <option value="employee">Employee</option>
                            <option value="customer">Customer</option>
                        </select>
                        <select defaultValue={filters.status} onChange={(event) => search({ ...filters, status: event.target.value })} className={inputClass}>
                            <option value="">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    {editingUser && (
                        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={`Edit ${editingUser.name}`}>
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    editForm.patch(`/admin/users/${editingUser.user_id}`, {
                                        onSuccess: () => setEditingUser(null),
                                    });
                                }}
                                className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-xl bg-card p-5"
                            >
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="text-xl font-extrabold">Edit User</h2>
                                    <button type="button" onClick={() => setEditingUser(null)} className="min-h-10 px-3 font-bold">Close</button>
                                </div>
                                <div className="grid gap-3 md:grid-cols-2">
                                    {[
                                        ['name', 'Name', 'text'],
                                        ['email', 'Email', 'email'],
                                        ['password', 'New Password', 'password'],
                                        ['phone_number', 'Phone Number', 'text'],
                                        ['address', 'Address', 'text'],
                                    ].map(([field, label, type]) => (
                                        <label key={field} className="flex flex-col gap-1">
                                            <span className="font-medium">{label}</span>
                                            <input type={type} value={editForm.data[field]} onChange={(event) => editForm.setData(field, event.target.value)} className={inputClass} />
                                            {editForm.errors[field] && <span className="text-sm text-danger">{editForm.errors[field]}</span>}
                                        </label>
                                    ))}
                                    <label className="flex flex-col gap-1">
                                        <span className="font-medium">Role</span>
                                        <select value={editForm.data.role} onChange={(event) => editForm.setData('role', event.target.value)} className={inputClass}>
                                            <option value="admin">Admin</option>
                                            <option value="employee">Employee</option>
                                            <option value="customer">Customer</option>
                                        </select>
                                    </label>
                                    <label className="flex flex-col gap-1">
                                        <span className="font-medium">Status</span>
                                        <select value={editForm.data.status} onChange={(event) => editForm.setData('status', event.target.value)} className={inputClass}>
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </label>
                                    <button type="submit" disabled={editForm.processing} className="min-h-12 rounded-full bg-accent px-5 font-bold text-on-accent md:col-span-2">Save User</button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="space-y-3">
                        {users.data.map((user) => (
                            <div key={user.user_id} className="grid items-center gap-3 rounded-xl bg-surface p-3 md:grid-cols-[1fr_1fr_120px_120px_auto]">
                                <div>
                                    <p className="font-bold">{user.name}</p>
                                    <p className="text-sm text-ink-muted">{user.email}</p>
                                </div>
                                <span className="text-sm">{user.phone_number || 'No phone'}</span>
                                <span className="text-sm">{user.role}</span>
                                <span className="text-sm">{user.status}</span>
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => beginEdit(user)} className="min-h-10 rounded-full border border-line px-3">Edit</button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (window.confirm(`Delete ${user.email}?`)) {
                                                router.delete(`/admin/users/${user.user_id}`);
                                            }
                                        }}
                                        className="min-h-10 rounded-full border border-danger px-3 text-danger"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                        {users.data.length === 0 && <p className="py-6 text-center text-ink-muted">No users found.</p>}
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
