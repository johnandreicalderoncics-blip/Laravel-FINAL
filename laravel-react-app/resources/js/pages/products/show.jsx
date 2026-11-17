import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import Icon from '../../components/Icon';
import ProductImage from '../../components/ProductImage';
import QuantityStepper from '../../components/QuantityStepper';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { formatPrice } from '../../lib/format';
import { routes } from '../../lib/routes';
import { stockNote } from '../../lib/stock';
import { useCartItem } from '../../lib/useCartItem';

export default function ProductShow({ product }) {
    const { quantity: quantityInCart, setQuantity, isBusy, error } = useCartItem(product);
    const [chosenQuantity, setChosenQuantity] = useState(Math.max(1, quantityInCart));
    const [confirmation, setConfirmation] = useState(null);
    const isOutOfStock = product.availableQuantity === 0;
    const isInCart = quantityInCart > 0;
    const note = stockNote(product);

    function saveToCart() {
        setConfirmation(null);
        setQuantity(chosenQuantity, () => setConfirmation(isInCart ? 'Cart updated' : 'Added to cart'));
    }

    return (
        <StorefrontLayout>
            <Head title={product.name} />

            <Link
                href={routes.shop()}
                className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 font-semibold text-accent-ink hover:bg-card"
            >
                <Icon name="chevron-left" />
                Shop
            </Link>

            <div className="mt-2 grid overflow-hidden rounded-xl bg-card md:grid-cols-2">
                <ProductImage product={product} isDimmed={isOutOfStock} className="w-full rounded-none" />

                <div className="p-4 pb-28 md:p-8">
                    {product.category && <p className="text-ink-muted">{product.category}</p>}
                    <h1 className="text-2xl leading-tight font-extrabold md:text-3xl">{product.name}</h1>
                    <p className="mt-3 text-3xl font-black text-accent-ink tabular-nums">{formatPrice(product.price)}</p>

                    {isOutOfStock ? (
                        <p className="mt-1 font-semibold text-ink-muted">Out of stock</p>
                    ) : note ? (
                        <p className="mt-1 font-semibold text-accent-ink">{note}</p>
                    ) : (
                        <p className="mt-1 font-semibold text-success">In stock</p>
                    )}

                    {product.description && <p className="mt-4 whitespace-pre-line">{product.description}</p>}

                    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:static md:mt-8 md:border-0 md:p-0">
                        <div className="flex items-center gap-3">
                            {!isOutOfStock && (
                                <QuantityStepper
                                    quantity={chosenQuantity}
                                    min={1}
                                    max={product.availableQuantity}
                                    productName={product.name}
                                    isBusy={isBusy}
                                    onChange={setChosenQuantity}
                                />
                            )}
                            <button
                                type="button"
                                className="min-h-12 flex-1 rounded-full bg-accent px-6 text-lg font-bold text-on-accent hover:brightness-95 active:brightness-90 disabled:bg-surface disabled:text-ink-muted"
                                disabled={isOutOfStock || isBusy}
                                onClick={saveToCart}
                            >
                                {isOutOfStock ? 'Out of Stock' : isInCart ? 'Update Cart' : 'Add to Cart'}
                            </button>
                        </div>

                        <p role="status" className="mt-2 min-h-6 font-semibold text-success empty:hidden md:empty:block">
                            {confirmation}
                        </p>
                        {error && (
                            <p role="alert" className="text-danger">
                                {error}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
