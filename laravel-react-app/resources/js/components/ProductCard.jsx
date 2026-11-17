import { Link } from '@inertiajs/react';
import { formatPrice } from '../lib/format';
import { routes } from '../lib/routes';
import { stockNote } from '../lib/stock';
import { useCartItem } from '../lib/useCartItem';
import ProductImage from './ProductImage';
import QuantityStepper from './QuantityStepper';

/**
 * One product in the Shop grid: a white card with the photo edge to edge,
 * name, price, stock note and the Add button, which becomes a stepper once
 * the product is in the cart.
 */
export default function ProductCard({ product }) {
    const { quantity, setQuantity, isBusy, error } = useCartItem(product);
    const isOutOfStock = product.availableQuantity === 0;
    const note = stockNote(product);

    return (
        <li className="flex flex-col overflow-hidden rounded-xl bg-card">
            <Link href={routes.product(product.id)} className="group flex flex-col">
                <ProductImage product={product} isDimmed={isOutOfStock} className="rounded-none" />
                <span className="line-clamp-2 px-2.5 pt-2 leading-snug group-hover:underline">{product.name}</span>
            </Link>

            <div className="flex flex-1 flex-col px-2.5 pb-2.5">
                <p className="mt-1 text-lg font-extrabold text-accent-ink tabular-nums">{formatPrice(product.price)}</p>

                {note && !isOutOfStock && <p className="text-sm font-semibold text-accent-ink">{note}</p>}

                <div className="mt-auto flex min-h-11 items-center justify-end pt-2">
                    {isOutOfStock ? (
                        <p className="w-full text-sm font-semibold text-ink-muted">Out of stock</p>
                    ) : quantity > 0 ? (
                        <QuantityStepper
                            quantity={quantity}
                            max={product.availableQuantity}
                            productName={product.name}
                            isBusy={isBusy}
                            decreaseLabel={
                                quantity === 1 ? `Remove ${product.name} from cart` : `Decrease quantity of ${product.name}`
                            }
                            onChange={(nextQuantity) => setQuantity(nextQuantity)}
                        />
                    ) : (
                        <button
                            type="button"
                            className="min-h-11 min-w-16 rounded-full bg-accent px-5 font-bold text-on-accent hover:brightness-95 active:brightness-90 disabled:opacity-60"
                            aria-label={`Add ${product.name} to cart`}
                            disabled={isBusy}
                            onClick={() => setQuantity(1)}
                        >
                            Add
                        </button>
                    )}
                </div>

                {error && (
                    <p role="alert" className="mt-1 text-sm text-danger">
                        {error}
                    </p>
                )}
            </div>
        </li>
    );
}
