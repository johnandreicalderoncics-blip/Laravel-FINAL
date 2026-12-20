import { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { routes } from '../../lib/routes';

export default function CatalogIndex({ products, categories, filters }) {
    const { errors, flash } = usePage().props;
    const [editing, setEditing] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-3';
    const productForm = useForm({
        product_name: '',
        category_id: '',
        description: '',
        price: '',
        available_quantity: '',
        reorder_level: '10',
        status: 'active',
        image: null,
    });
    const categoryForm = useForm({ category_name: '', description: '' });
    const categoryEditForm = useForm({ category_name: '', description: '' });
    const editForm = useForm({
        product_name: '',
        category_id: '',
        description: '',
        price: '',
        available_quantity: '',
        reorder_level: '10',
        status: 'active',
        image: null,
    });

    function filter(next) {
        router.get(routes.catalog(), next, { preserveState: true, replace: true });
    }

    function beginEdit(product) {
        setEditing(product);
        editForm.setData({
            product_name: product.product_name,
            category_id: product.category_id || '',
            description: product.description || '',
            price: product.price,
            available_quantity: product.available_quantity,
            reorder_level: product.reorder_level,
            status: product.status,
            image: null,
        });
    }

    return (
        <StorefrontLayout>
            <Head title="Catalog Management" />
            <div className="space-y-6">
                {flash?.status && <p className="rounded-xl bg-card p-3 font-semibold">{flash.status}</p>}
                {errors?.product && <p role="alert" className="rounded-xl bg-card p-3 font-semibold text-danger">{errors.product}</p>}
                {errors?.category && <p role="alert" className="rounded-xl bg-card p-3 font-semibold text-danger">{errors.category}</p>}

                <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            productForm.post('/catalog/products', { onSuccess: () => productForm.reset() });
                        }}
                        className="grid gap-3 rounded-xl bg-card p-5 md:grid-cols-2"
                    >
                        <h1 className="text-2xl font-extrabold md:col-span-2">Catalog Management</h1>
                        {[
                            ['product_name', 'Product Name', 'text'],
                            ['price', 'Price', 'number'],
                            ['available_quantity', 'Available Quantity', 'number'],
                            ['reorder_level', 'Reorder Level', 'number'],
                        ].map(([field, label, type]) => (
                            <label key={field} className="flex flex-col gap-1">
                                <span className="font-medium">{label}</span>
                                <input type={type} step={field === 'price' ? '0.01' : undefined} value={productForm.data[field]} onChange={(event) => productForm.setData(field, event.target.value)} className={inputClass} />
                                {productForm.errors[field] && <span className="text-sm text-danger">{productForm.errors[field]}</span>}
                            </label>
                        ))}
                        <label className="flex flex-col gap-1">
                            <span className="font-medium">Category</span>
                            <select value={productForm.data.category_id} onChange={(event) => productForm.setData('category_id', event.target.value)} className={inputClass}>
                                <option value="">Uncategorized</option>
                                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                            {productForm.errors.category_id && <span className="text-sm text-danger">{productForm.errors.category_id}</span>}
                        </label>
                        <label className="flex flex-col gap-1">
                            <span className="font-medium">Status</span>
                            <select value={productForm.data.status} onChange={(event) => productForm.setData('status', event.target.value)} className={inputClass}>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </label>
                        <label className="flex flex-col gap-1 md:col-span-2">
                            <span className="font-medium">Description</span>
                            <textarea value={productForm.data.description} onChange={(event) => productForm.setData('description', event.target.value)} className="min-h-24 w-full rounded-xl bg-surface px-3 py-2" />
                        </label>
                        <label className="flex flex-col gap-1 md:col-span-2">
                            <span className="font-medium">Image</span>
                            <input type="file" accept="image/*" onChange={(event) => productForm.setData('image', event.target.files[0] || null)} />
                            {productForm.errors.image && <span className="text-sm text-danger">{productForm.errors.image}</span>}
                        </label>
                        <button type="submit" disabled={productForm.processing} className="min-h-12 rounded-full bg-accent px-5 font-bold text-on-accent md:col-span-2">Create Product</button>
                    </form>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            categoryForm.post('/catalog/categories', { onSuccess: () => categoryForm.reset() });
                        }}
                        className="flex flex-col gap-3 rounded-xl bg-card p-5"
                    >
                        <h2 className="text-xl font-extrabold">Categories</h2>
                        <input placeholder="Category name" value={categoryForm.data.category_name} onChange={(event) => categoryForm.setData('category_name', event.target.value)} className={inputClass} />
                        {categoryForm.errors.category_name && <span className="text-sm text-danger">{categoryForm.errors.category_name}</span>}
                        <textarea placeholder="Description" value={categoryForm.data.description} onChange={(event) => categoryForm.setData('description', event.target.value)} className="min-h-20 rounded-xl bg-surface px-3 py-2" />
                        <button type="submit" disabled={categoryForm.processing} className="min-h-11 rounded-full bg-ink px-4 font-bold text-page">Create Category</button>
                        <div className="space-y-2 pt-2">
                            {categories.map((category) => (
                                <div key={category.id} className="flex items-center justify-between gap-2 rounded-xl bg-surface p-3">
                                    <div>
                                        <p className="font-bold">{category.name}</p>
                                        <p className="text-xs text-ink-muted">{category.productCount} products</p>
                                    </div>
                                        <div className="flex gap-2">
                                            <button type="button" onClick={() => {
                                                setEditingCategory(category);
                                                categoryEditForm.setData({ category_name: category.name, description: category.description || '' });
                                            }} className="text-sm font-bold">Edit</button>
                                            <button type="button" onClick={() => {
                                                if (window.confirm(`Delete ${category.name}?`)) router.delete(`/catalog/categories/${category.id}`);
                                            }} className="text-sm font-bold text-danger">Delete</button>
                                        </div>
                                </div>
                            ))}
                        </div>
                    </form>
                </div>

                <div className="rounded-xl bg-card p-5">
                    <div className="mb-4 grid gap-3 md:grid-cols-3">
                        <input
                            defaultValue={filters.search}
                            placeholder="Search products"
                            onChange={(event) => filter({ ...filters, search: event.target.value })}
                            className={inputClass}
                        />
                        <select defaultValue={filters.category || ''} onChange={(event) => filter({ ...filters, category: event.target.value })} className={inputClass}>
                            <option value="">All categories</option>
                            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                        </select>
                        <select defaultValue={filters.status} onChange={(event) => filter({ ...filters, status: event.target.value })} className={inputClass}>
                            <option value="">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="space-y-3">
                        {products.data.map((product) => (
                            <div key={product.product_id} className="grid gap-3 rounded-xl bg-surface p-3 md:grid-cols-[minmax(0,1fr)_100px_80px_185px] md:items-center">
                                <div>
                                    <p className="font-bold">{product.product_name}</p>
                                    <p className="text-sm text-ink-muted">{product.category?.category_name || 'Uncategorized'} · ₱{Number(product.price).toFixed(2)}</p>
                                </div>
                                <span className="text-sm">{product.available_quantity} in stock</span>
                                <span className="text-sm font-semibold">{product.status}</span>
                                <div className="min-w-0 flex flex-wrap items-center justify-end gap-2">
                                    <button type="button" onClick={() => beginEdit(product)} className="min-h-10 rounded-full border border-line px-3">Edit</button>
                                    {product.status === 'active' ? (
                                        <button type="button" onClick={() => router.post(`/catalog/products/${product.product_id}/archive`)} className="min-h-10 flex-1 rounded-full border border-line px-3">Archive</button>
                                    ) : (
                                        <button type="button" onClick={() => router.post(`/catalog/products/${product.product_id}/restore`)} className="min-h-10 flex-1 rounded-full border border-line px-3">Restore</button>
                                    )}
                                    <button type="button" onClick={() => {
                                        if (window.confirm(`Delete ${product.product_name}?`)) router.delete(`/catalog/products/${product.product_id}`);
                                    }} className="min-h-10 rounded-full border border-danger px-3 text-danger">Delete</button>
                                </div>
                            </div>
                        ))}
                            {editingCategory && (
                                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={`Edit ${editingCategory.name}`}>
                                    <form
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            categoryEditForm.patch(`/catalog/categories/${editingCategory.id}`, {
                                                onSuccess: () => setEditingCategory(null),
                                            });
                                        }}
                                        className="w-full max-w-md rounded-xl bg-card p-5"
                                    >
                                        <div className="mb-4 flex items-center justify-between">
                                            <h2 className="text-xl font-extrabold">Edit Category</h2>
                                            <button type="button" onClick={() => setEditingCategory(null)} className="min-h-10 px-3 font-bold">Close</button>
                                        </div>
                                        <div className="flex flex-col gap-3">
                                            <input value={categoryEditForm.data.category_name} onChange={(event) => categoryEditForm.setData('category_name', event.target.value)} className={inputClass} />
                                            {categoryEditForm.errors.category_name && <span className="text-sm text-danger">{categoryEditForm.errors.category_name}</span>}
                                            <textarea value={categoryEditForm.data.description} onChange={(event) => categoryEditForm.setData('description', event.target.value)} className="min-h-24 rounded-xl bg-surface px-3 py-2" />
                                            <button type="submit" disabled={categoryEditForm.processing} className="min-h-12 rounded-full bg-accent px-5 font-bold text-on-accent">Save Category</button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {editing && (
                                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={`Edit ${editing.product_name}`}>
                                    <form
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            editForm
                                                .transform((data) => ({ ...data, _method: 'PATCH' }))
                                                .post(`/catalog/products/${editing.product_id}`, {
                                                    forceFormData: true,
                                                    onSuccess: () => setEditing(null),
                                                });
                                        }}
                                        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-xl bg-card p-5"
                                    >
                                        <div className="mb-4 flex items-center justify-between">
                                            <h2 className="text-xl font-extrabold">Edit Product</h2>
                                            <button type="button" onClick={() => setEditing(null)} className="min-h-10 px-3 font-bold">Close</button>
                                        </div>
                                        <div className="grid gap-3 md:grid-cols-2">
                                            <label className="flex flex-col gap-1">
                                                <span className="font-medium">Product Name</span>
                                                <input value={editForm.data.product_name} onChange={(event) => editForm.setData('product_name', event.target.value)} className={inputClass} />
                                                {editForm.errors.product_name && <span className="text-sm text-danger">{editForm.errors.product_name}</span>}
                                            </label>
                                            <label className="flex flex-col gap-1">
                                                <span className="font-medium">Price</span>
                                                <input type="number" min="0" step="0.01" value={editForm.data.price} onChange={(event) => editForm.setData('price', event.target.value)} className={inputClass} />
                                                {editForm.errors.price && <span className="text-sm text-danger">{editForm.errors.price}</span>}
                                            </label>
                                            <label className="flex flex-col gap-1">
                                                <span className="font-medium">Available Quantity</span>
                                                <input type="number" value={editForm.data.available_quantity} onChange={(event) => editForm.setData('available_quantity', event.target.value)} className={inputClass} />
                                                {editForm.errors.available_quantity && <span className="text-sm text-danger">{editForm.errors.available_quantity}</span>}
                                            </label>
                                            <label className="flex flex-col gap-1">
                                                <span className="font-medium">Reorder Level</span>
                                                <input type="number" value={editForm.data.reorder_level} onChange={(event) => editForm.setData('reorder_level', event.target.value)} className={inputClass} />
                                                {editForm.errors.reorder_level && <span className="text-sm text-danger">{editForm.errors.reorder_level}</span>}
                                            </label>
                                            <label className="flex flex-col gap-1">
                                                <span className="font-medium">Category</span>
                                                <select value={editForm.data.category_id} onChange={(event) => editForm.setData('category_id', event.target.value)} className={inputClass}>
                                                    <option value="">Uncategorized</option>
                                                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                                                </select>
                                                {editForm.errors.category_id && <span className="text-sm text-danger">{editForm.errors.category_id}</span>}
                                            </label>
                                            <label className="flex flex-col gap-1">
                                                <span className="font-medium">Status</span>
                                                <select value={editForm.data.status} onChange={(event) => editForm.setData('status', event.target.value)} className={inputClass}>
                                                    <option value="active">Active</option>
                                                    <option value="inactive">Inactive</option>
                                                </select>
                                                {editForm.errors.status && <span className="text-sm text-danger">{editForm.errors.status}</span>}
                                            </label>
                                            <label className="flex flex-col gap-1 md:col-span-2">
                                                <span className="font-medium">Description</span>
                                                <textarea value={editForm.data.description} onChange={(event) => editForm.setData('description', event.target.value)} className="min-h-24 rounded-xl bg-surface px-3 py-2" />
                                                {editForm.errors.description && <span className="text-sm text-danger">{editForm.errors.description}</span>}
                                            </label>
                                            <label className="flex flex-col gap-1 md:col-span-2">
                                                <span className="font-medium">Replace Image</span>
                                                <input type="file" accept="image/*" onChange={(event) => editForm.setData('image', event.target.files[0] || null)} />
                                                {editForm.errors.image && <span className="text-sm text-danger">{editForm.errors.image}</span>}
                                            </label>
                                            <button type="submit" disabled={editForm.processing} className="min-h-12 rounded-full bg-accent px-5 font-bold text-on-accent md:col-span-2">Save Changes</button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        {products.data.length === 0 && <p className="py-6 text-center text-ink-muted">No products found.</p>}
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
